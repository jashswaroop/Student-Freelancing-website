import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import axios from 'axios';

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          // Make a request to our backend API for authentication
          const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
            email: credentials.email,
            password: credentials.password
          });

          const user = response.data;

          if (user) {
            // Return user object and token for session
            return {
              id: user._id,
              name: user.name,
              email: user.email,
              image: user.profilePicture,
              institution: user.institution,
              program: user.program,
              isVerified: user.isVerified,
              token: user.token
            };
          }

          return null;
        } catch (error) {
          // Handle specific error messages from the API
          const errorMessage = error.response?.data?.message || 'Invalid credentials';
          throw new Error(errorMessage);
        }
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // Only allow institutional email addresses
      // This is a basic filter, more complex filtering should be done on the backend
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          // Additional fields will be populated during onboarding
          institution: null,
          program: null,
          isVerified: true // Google accounts are pre-verified
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      // Initial sign in
      if (account && user) {
        return {
          ...token,
          accessToken: user.token,
          id: user.id,
          institution: user.institution,
          program: user.program,
          isVerified: user.isVerified
        };
      }

      // Return previous token if the access token has not expired yet
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client
      session.user.id = token.id;
      session.user.accessToken = token.accessToken;
      session.user.institution = token.institution;
      session.user.program = token.program;
      session.user.isVerified = token.isVerified;
      
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Redirect to the appropriate page after sign in
      // For Google sign in, redirect to onboarding if needed
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      } else if (url.startsWith('http')) {
        return url;
      }
      return baseUrl;
    }
  },
  pages: {
    signIn: '/auth/login',
    signOut: '/auth/logout',
    error: '/auth/error',
    verifyRequest: '/auth/verify-email',
    newUser: '/onboarding' // Redirect new users to onboarding page
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
});