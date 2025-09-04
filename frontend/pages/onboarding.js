import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Layout from '../components/layout/Layout';
import axios from 'axios';

const Onboarding = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    institution: '',
    program: '',
    graduationYear: new Date().getFullYear() + 4,
    skills: [],
    interests: [],
    bio: '',
    profilePicture: null,
    profilePicturePreview: null,
    socialLinks: {
      github: '',
      linkedin: '',
      portfolio: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth/login');
    } else if (status === 'authenticated' && session?.user?.institution) {
      // If user already has institution set, they've completed onboarding
      router.replace('/feed');
    }
  }, [status, session, router]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Handle profile picture upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        profilePicture: file
      });
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          profilePicturePreview: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Add skill to list
  const addSkill = () => {
    if (skillInput && !formData.skills.includes(skillInput)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput]
      });
      setSkillInput('');
    }
  };

  // Remove skill from list
  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove)
    });
  };

  // Add interest to list
  const addInterest = () => {
    if (interestInput && !formData.interests.includes(interestInput)) {
      setFormData({
        ...formData,
        interests: [...formData.interests, interestInput]
      });
      setInterestInput('');
    }
  };

  // Remove interest from list
  const removeInterest = (interestToRemove) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter(interest => interest !== interestToRemove)
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create form data for file upload
      const profileData = new FormData();
      
      // Add all form fields to FormData
      Object.keys(formData).forEach(key => {
        if (key === 'socialLinks') {
          profileData.append(key, JSON.stringify(formData[key]));
        } else if (key === 'profilePicture' && formData[key]) {
          profileData.append(key, formData[key]);
        } else if (key !== 'profilePicturePreview') {
          profileData.append(key, formData[key]);
        }
      });

      // Send data to API
      const response = await axios.post('/api/profile/onboarding', profileData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${session?.user?.accessToken}`
        }
      });

      // Redirect to feed on success
      router.push('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete onboarding. Please try again.');
      setLoading(false);
    }
  };

  // Handle step navigation
  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  // Loading state
  if (status === 'loading') {
    return (
      <Layout title="Setting Up Your Profile - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Complete Your Profile - StudentNet" description="Set up your student profile to connect with peers and showcase your skills">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl">
          <h1 className="text-2xl font-bold text-white mb-6 text-center">Complete Your Profile</h1>
          
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-slate-300">
                Step {step} of 3
              </span>
              <span className="text-sm font-medium text-slate-300">
                {Math.round((step / 3) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5">
              <div 
                className="bg-primary-500 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${(step / 3) * 100}%` }}
              ></div>
            </div>
          </div>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Academic Information */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">Academic Information</h2>
                <p className="text-slate-300 mb-4">
                  Tell us about your educational background to help connect you with peers from your institution.
                </p>
                
                <div className="mb-4">
                  <label htmlFor="institution" className="block text-sm font-medium text-slate-300 mb-1">
                    Institution/University *
                  </label>
                  <input
                    type="text"
                    id="institution"
                    name="institution"
                    value={formData.institution}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                    placeholder="e.g. Stanford University"
                    required
                  />
                </div>
                
                <div className="mb-4">
                  <label htmlFor="program" className="block text-sm font-medium text-slate-300 mb-1">
                    Program/Major *
                  </label>
                  <input
                    type="text"
                    id="program"
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                    placeholder="e.g. Computer Science"
                    required
                  />
                </div>
                
                <div className="mb-4">
                  <label htmlFor="graduationYear" className="block text-sm font-medium text-slate-300 mb-1">
                    Expected Graduation Year
                  </label>
                  <select
                    id="graduationYear"
                    name="graduationYear"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                  >
                    {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex justify-end mt-8">
                  <button
                    type="button"
                    onClick={nextStep}
                    className="btn-primary py-2 px-6 rounded-lg"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
            
            {/* Step 2: Skills & Interests */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">Skills & Interests</h2>
                <p className="text-slate-300 mb-4">
                  Share your skills and interests to connect with like-minded peers and find relevant projects.
                </p>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Skills
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      className="flex-grow px-4 py-2 bg-slate-700 border border-slate-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                      placeholder="e.g. JavaScript, Python, UI Design"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-r-lg"
                    >
                      Add
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.skills.map((skill, index) => (
                      <span 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        {skill}
                        <button 
                          type="button" 
                          onClick={() => removeSkill(skill)} 
                          className="ml-2 text-slate-400 hover:text-slate-200"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Project Interests
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      className="flex-grow px-4 py-2 bg-slate-700 border border-slate-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                      placeholder="e.g. Web Development, Machine Learning"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                    />
                    <button
                      type="button"
                      onClick={addInterest}
                      className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-r-lg"
                    >
                      Add
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.interests.map((interest, index) => (
                      <span 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        {interest}
                        <button 
                          type="button" 
                          onClick={() => removeInterest(interest)} 
                          className="ml-2 text-slate-400 hover:text-slate-200"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-between mt-8">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="btn-secondary py-2 px-6 rounded-lg"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={nextStep}
                    className="btn-primary py-2 px-6 rounded-lg"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
            
            {/* Step 3: Profile & Social */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">Profile & Social</h2>
                <p className="text-slate-300 mb-4">
                  Complete your profile with a bio, profile picture, and social links to help others connect with you.
                </p>
                
                <div className="mb-6">
                  <label htmlFor="bio" className="block text-sm font-medium text-slate-300 mb-1">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="4"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                    placeholder="Tell others about yourself, your interests, and what you're looking to collaborate on..."
                  ></textarea>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Profile Picture
                  </label>
                  <div className="flex items-center space-x-6">
                    <div className="shrink-0">
                      <div className="h-24 w-24 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center">
                        {formData.profilePicturePreview ? (
                          <img 
                            src={formData.profilePicturePreview} 
                            alt="Profile preview" 
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <label className="block">
                      <span className="sr-only">Choose profile photo</span>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-slate-400
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-lg file:border-0
                          file:text-sm file:font-medium
                          file:bg-primary-600 file:text-white
                          hover:file:bg-primary-700
                          file:cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-md font-medium text-slate-300 mb-3">Social Links</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <span className="bg-slate-700 p-2 rounded-l-lg border-r border-slate-600">
                        <svg className="h-5 w-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        name="socialLinks.github"
                        value={formData.socialLinks.github}
                        onChange={handleChange}
                        className="flex-grow px-4 py-2 bg-slate-700 border-y border-r border-slate-600 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                        placeholder="GitHub username"
                      />
                    </div>
                    
                    <div className="flex items-center">
                      <span className="bg-slate-700 p-2 rounded-l-lg border-r border-slate-600">
                        <svg className="h-5 w-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        name="socialLinks.linkedin"
                        value={formData.socialLinks.linkedin}
                        onChange={handleChange}
                        className="flex-grow px-4 py-2 bg-slate-700 border-y border-r border-slate-600 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                        placeholder="LinkedIn username or full URL"
                      />
                    </div>
                    
                    <div className="flex items-center">
                      <span className="bg-slate-700 p-2 rounded-l-lg border-r border-slate-600">
                        <svg className="h-5 w-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        name="socialLinks.portfolio"
                        value={formData.socialLinks.portfolio}
                        onChange={handleChange}
                        className="flex-grow px-4 py-2 bg-slate-700 border-y border-r border-slate-600 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                        placeholder="Portfolio website URL"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between mt-8">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="btn-secondary py-2 px-6 rounded-lg"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn-primary py-2 px-6 rounded-lg flex items-center"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      'Complete Profile'
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Onboarding;