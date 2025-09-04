import React from 'react';
import Link from 'next/link';
import Layout from '../components/layout/Layout';
import { useSession } from 'next-auth/react';
import Image from 'next/image';

export default function Home() {
  const { data: session } = useSession();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Connect, Collaborate, and Grow with Fellow Students
            </h1>
            <p className="text-xl text-slate-300 mb-8">
              Join StudentNet, the social platform exclusively for students to showcase projects, form teams, and build your professional network.
            </p>
            <div className="flex flex-wrap gap-4">
              {!session ? (
                <>
                  <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
                    Join Now
                  </Link>
                  <Link href="/auth/login" className="btn-secondary text-lg px-8 py-3">
                    Sign In
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/feed" className="btn-primary text-lg px-8 py-3">
                    Go to Feed
                  </Link>
                  <Link href="/projects" className="btn-secondary text-lg px-8 py-3">
                    Explore Projects
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute -top-16 -left-16 w-64 h-64 bg-primary-500/30 rounded-full filter blur-3xl"></div>
            <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-secondary-500/30 rounded-full filter blur-3xl"></div>
            <div className="relative z-10 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="bg-slate-700/50 backdrop-blur-sm border border-slate-600 rounded-xl p-4 shadow-lg">
                    <h3 className="text-lg font-semibold text-white">Project Showcase</h3>
                    <p className="text-sm text-slate-300">Share your work with peers and potential collaborators</p>
                  </div>
                  <div className="bg-slate-700/50 backdrop-blur-sm border border-slate-600 rounded-xl p-4 shadow-lg">
                    <h3 className="text-lg font-semibold text-white">Team Formation</h3>
                    <p className="text-sm text-slate-300">Find the perfect teammates for your next project</p>
                  </div>
                </div>
                <div className="space-y-4 mt-8">
                  <div className="bg-slate-700/50 backdrop-blur-sm border border-slate-600 rounded-xl p-4 shadow-lg">
                    <h3 className="text-lg font-semibold text-white">Skill Matching</h3>
                    <p className="text-sm text-slate-300">Connect with students who complement your abilities</p>
                  </div>
                  <div className="bg-slate-700/50 backdrop-blur-sm border border-slate-600 rounded-xl p-4 shadow-lg">
                    <h3 className="text-lg font-semibold text-white">Learning Communities</h3>
                    <p className="text-sm text-slate-300">Join groups focused on your interests and goals</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 border-t border-slate-800">
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
          Everything You Need to Succeed
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Customizable Profiles</h3>
            <p className="text-slate-300">
              Showcase your skills, projects, and interests with a personalized profile that highlights your unique talents and academic journey.
            </p>
          </div>
          
          {/* Feature 2 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Project Showcase</h3>
            <p className="text-slate-300">
              Share your academic and personal projects with the community, receive feedback, and gain recognition for your work.
            </p>
          </div>
          
          {/* Feature 3 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Collaboration Hub</h3>
            <p className="text-slate-300">
              Find teammates for projects, hackathons, and study groups based on complementary skills and shared interests.
            </p>
          </div>
          
          {/* Feature 4 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Smart Networking</h3>
            <p className="text-slate-300">
              Connect with students across institutions who share your academic interests, career goals, or technical specialties.
            </p>
          </div>
          
          {/* Feature 5 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Activity Feed</h3>
            <p className="text-slate-300">
              Stay updated with a personalized feed of projects, opportunities, and updates from your network and communities.
            </p>
          </div>
          
          {/* Feature 6 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Learning Resources</h3>
            <p className="text-slate-300">
              Access shared educational resources, tutorials, and materials contributed by the community to support your learning journey.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 border-t border-slate-800">
        <div className="bg-gradient-to-r from-primary-500/20 to-secondary-500/20 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 md:p-12 shadow-xl">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Join the Community?
            </h2>
            <p className="text-xl text-slate-300 mb-8">
              Connect with thousands of students, showcase your projects, and find your next collaboration opportunity.
            </p>
            {!session ? (
              <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
                Create Your Account
              </Link>
            ) : (
              <Link href="/feed" className="btn-primary text-lg px-8 py-3">
                Go to Your Feed
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 border-t border-slate-800">
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
          What Students Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Testimonial 1 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden mr-4">
                <span className="text-white font-medium">A</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white">Alex Johnson</h4>
                <p className="text-sm text-slate-400">Computer Science, Stanford University</p>
              </div>
            </div>
            <p className="text-slate-300">
              "StudentNet helped me find the perfect team for our senior project. The skills matching feature connected me with students who had exactly the expertise we needed."
            </p>
          </div>
          
          {/* Testimonial 2 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden mr-4">
                <span className="text-white font-medium">M</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white">Maya Patel</h4>
                <p className="text-sm text-slate-400">UX Design, Rhode Island School of Design</p>
              </div>
            </div>
            <p className="text-slate-300">
              "Showcasing my portfolio projects on StudentNet has led to amazing opportunities. I've received feedback from peers and even connected with internship opportunities."
            </p>
          </div>
          
          {/* Testimonial 3 */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden mr-4">
                <span className="text-white font-medium">J</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white">James Wilson</h4>
                <p className="text-sm text-slate-400">Data Science, MIT</p>
              </div>
            </div>
            <p className="text-slate-300">
              "The communities feature has been invaluable for connecting with other students interested in machine learning. We share resources and collaborate on research projects."
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}