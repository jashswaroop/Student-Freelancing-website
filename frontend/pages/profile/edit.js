import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
// Removed next-auth and axios imports for MVP implementation

const EditProfile = () => {
  const router = useRouter();
  // Using local storage for authentication in MVP implementation
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    institution: '',
    program: '',
    graduationYear: '',
    skills: [],
    interests: [],
    socialLinks: {
      github: '',
      linkedin: '',
      portfolio: ''
    },
    privacySettings: {
      showEmail: false,
      showProjects: true,
      showSkills: true
    }
  });
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Redirect if not authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    
    fetchProfileData();
  }, [router]);
  
  const fetchProfileData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profile/me', {
        headers: {
          'x-auth-token': token
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch profile');
      }
      
      const profileData = await response.json();
      
      // Set form data from profile
      setFormData({
        name: profileData.name || '',
        bio: profileData.bio || '',
        institution: profileData.institution || '',
        program: profileData.program || '',
        graduationYear: profileData.graduationYear || '',
        skills: profileData.skills || [],
        interests: profileData.interests || [],
        socialLinks: {
          github: profileData.socialLinks?.github || '',
          linkedin: profileData.socialLinks?.linkedin || '',
          portfolio: profileData.socialLinks?.portfolio || ''
        },
        privacySettings: {
          showEmail: profileData.privacySettings?.showEmail || false,
          showProjects: profileData.privacySettings?.showProjects || true,
          showSkills: profileData.privacySettings?.showSkills || true
        }
      });
      
      // Set profile image preview if exists
      if (profileData.profilePicture) {
        setImagePreview(profileData.profilePicture);
      }
      
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('privacy.')) {
      const privacyField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        privacySettings: {
          ...prev.privacySettings,
          [privacyField]: checked
        }
      }));
    } else if (name.startsWith('social.')) {
      const socialField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [socialField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };
  
  // Handle skills
  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };
  
  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };
  
  // Handle interests
  const addInterest = () => {
    if (interestInput.trim() && !formData.interests.includes(interestInput.trim())) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, interestInput.trim()]
      }));
      setInterestInput('');
    }
  };
  
  const removeInterest = (interestToRemove) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(interest => interest !== interestToRemove)
    }));
  };
  
  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('token');
      
      // Prepare data for API
      const profileData = {
        name: formData.name,
        bio: formData.bio,
        institution: formData.institution,
        program: formData.program,
        graduationYear: formData.graduationYear,
        skills: formData.skills,
        socialLinks: formData.socialLinks,
        privacySettings: formData.privacySettings
      };
      
      // Update profile information
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(profileData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      
      // For MVP, we're not handling file uploads
      // In a real implementation, we would handle profile picture upload here
      
      setSuccess('Profile updated successfully!');
      
      // Redirect to profile page after a short delay
      setTimeout(() => {
        const userId = localStorage.getItem('userId');
        router.push(`/profile/${userId}`);
      }, 2000);
      
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  // Loading state
  if (loading) {
    return (
      <Layout title="Edit Profile | StudyGig">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout 
      title="Edit Profile | StudyGig"
      description="Update your profile information, skills, and preferences"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-6">Edit Profile</h1>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg mb-6">
              <p>{error}</p>
            </div>
          )}
          
          {success && (
            <div className="bg-green-500/20 border border-green-500 text-green-200 px-6 py-4 rounded-lg mb-6">
              <p>{success}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Profile Picture */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Profile Picture</h2>
              
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="h-32 w-32 rounded-full border-4 border-slate-700 overflow-hidden bg-slate-700 flex-shrink-0">
                  {imagePreview ? (
                    <img 
                      src={imagePreview} 
                      alt="Profile Preview" 
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 m-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-grow">
                  <label className="block mb-2 text-sm font-medium text-slate-300">
                    Upload new profile picture
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-slate-400
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-medium
                      file:bg-slate-700 file:text-slate-300
                      hover:file:bg-slate-600
                      cursor-pointer"
                  />
                  <p className="mt-1 text-xs text-slate-400">PNG, JPG or GIF (Max. 2MB)</p>
                  
                  {uploadProgress > 0 && (
                    <div className="mt-2">
                      <div className="w-full bg-slate-700 rounded-full h-2.5">
                        <div 
                          className="bg-primary-500 h-2.5 rounded-full" 
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{uploadProgress}% uploaded</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Basic Information */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block mb-2 text-sm font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="institution" className="block mb-2 text-sm font-medium text-slate-300">
                    Institution
                  </label>
                  <input
                    type="text"
                    id="institution"
                    name="institution"
                    value={formData.institution}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="program" className="block mb-2 text-sm font-medium text-slate-300">
                    Program/Major
                  </label>
                  <input
                    type="text"
                    id="program"
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="graduationYear" className="block mb-2 text-sm font-medium text-slate-300">
                    Expected Graduation Year
                  </label>
                  <input
                    type="number"
                    id="graduationYear"
                    name="graduationYear"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    min={new Date().getFullYear()}
                    max={new Date().getFullYear() + 10}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <label htmlFor="bio" className="block mb-2 text-sm font-medium text-slate-300">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="4"
                  className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                  placeholder="Tell others about yourself..."
                ></textarea>
                <p className="mt-1 text-xs text-slate-400">Brief description for your profile. URLs are hyperlinked.</p>
              </div>
            </div>
            
            {/* Skills & Interests */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Skills & Interests</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Skills */}
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-300">
                    Skills
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-l-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                      placeholder="Add a skill..."
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-r-lg text-sm px-4 py-2.5"
                    >
                      Add
                    </button>
                  </div>
                  
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.skills.map((skill, index) => (
                      <div 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-2 text-slate-400 hover:text-white"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Interests */}
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-300">
                    Project Interests
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-l-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                      placeholder="Add an interest..."
                    />
                    <button
                      type="button"
                      onClick={addInterest}
                      className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-r-lg text-sm px-4 py-2.5"
                    >
                      Add
                    </button>
                  </div>
                  
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.interests.map((interest, index) => (
                      <div 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        {interest}
                        <button
                          type="button"
                          onClick={() => removeInterest(interest)}
                          className="ml-2 text-slate-400 hover:text-white"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Social Links</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="github" className="block mb-2 text-sm font-medium text-slate-300">
                    GitHub Username
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 text-sm text-slate-300 bg-slate-600 border border-r-0 border-slate-600 rounded-l-lg">
                      github.com/
                    </span>
                    <input
                      type="text"
                      id="github"
                      name="social.github"
                      value={formData.socialLinks.github}
                      onChange={handleChange}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-r-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="linkedin" className="block mb-2 text-sm font-medium text-slate-300">
                    LinkedIn Profile
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 text-sm text-slate-300 bg-slate-600 border border-r-0 border-slate-600 rounded-l-lg">
                      linkedin.com/in/
                    </span>
                    <input
                      type="text"
                      id="linkedin"
                      name="social.linkedin"
                      value={formData.socialLinks.linkedin}
                      onChange={handleChange}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-r-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    />
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="portfolio" className="block mb-2 text-sm font-medium text-slate-300">
                    Portfolio Website
                  </label>
                  <input
                    type="url"
                    id="portfolio"
                    name="social.portfolio"
                    value={formData.socialLinks.portfolio}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="https://"
                  />
                </div>
              </div>
            </div>
            
            {/* Privacy Settings */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Privacy Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    id="showEmail"
                    name="privacy.showEmail"
                    type="checkbox"
                    checked={formData.privacySettings.showEmail}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary-600 bg-slate-700 border-slate-600 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="showEmail" className="ml-2 text-sm font-medium text-slate-300">
                    Show my email address to other users
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    id="showProjects"
                    name="privacy.showProjects"
                    type="checkbox"
                    checked={formData.privacySettings.showProjects}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary-600 bg-slate-700 border-slate-600 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="showProjects" className="ml-2 text-sm font-medium text-slate-300">
                    Show my projects on my public profile
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    id="showSkills"
                    name="privacy.showSkills"
                    type="checkbox"
                    checked={formData.privacySettings.showSkills}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary-600 bg-slate-700 border-slate-600 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="showSkills" className="ml-2 text-sm font-medium text-slate-300">
                    Show my skills and interests on my public profile
                  </label>
                </div>
              </div>
            </div>
            
            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2.5 bg-slate-700 text-white font-medium text-sm rounded-lg hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-primary-600 text-white font-medium text-sm rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default EditProfile;