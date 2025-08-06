// Global Variables
let currentUser = null;
let jobs = [];
let chatMessages = [];
let encryptionKey = null;
let courses = {};

// Course data organized by field
function initializeCourses() {
    courses = {
        'programming': [
            {
                title: 'CS50: Introduction to Computer Science',
                platform: 'Harvard/edX',
                description: 'Harvard University\'s introduction to computer science and programming.',
                duration: '11 weeks',
                rating: 4.8,
                link: 'https://www.edx.org/course/introduction-computer-science-harvardx-cs50x'
            },
            {
                title: 'Python for Everybody',
                platform: 'Coursera',
                description: 'Learn to program and analyze data with Python from University of Michigan.',
                duration: '8 months',
                rating: 4.7,
                link: 'https://www.coursera.org/specializations/python'
            },
            {
                title: 'JavaScript Algorithms and Data Structures',
                platform: 'freeCodeCamp',
                description: 'Learn JavaScript fundamentals and earn a certification.',
                duration: '300 hours',
                rating: 4.6,
                link: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/'
            },
            {
                title: 'Full Stack Open',
                platform: 'University of Helsinki',
                description: 'Deep dive into modern web application development with React, Redux, Node.js.',
                duration: '13 parts',
                rating: 4.9,
                link: 'https://fullstackopen.com/en/'
            }
        ],
        'design': [
            {
                title: 'Introduction to User Experience Design',
                platform: 'Coursera',
                description: 'Learn UX design fundamentals from Georgia Institute of Technology.',
                duration: '4 weeks',
                rating: 4.5,
                link: 'https://www.coursera.org/learn/user-experience-design'
            },
            {
                title: 'Figma Academy',
                platform: 'Figma',
                description: 'Master Figma with official tutorials and best practices.',
                duration: 'Self-paced',
                rating: 4.7,
                link: 'https://www.figma.com/academy/'
            },
            {
                title: 'Adobe Creative Suite Tutorials',
                platform: 'Adobe',
                description: 'Official Adobe tutorials for Photoshop, Illustrator, and more.',
                duration: 'Various',
                rating: 4.4,
                link: 'https://helpx.adobe.com/creative-suite.html'
            }
        ],
        'data-science': [
            {
                title: 'Introduction to Data Science',
                platform: 'edX',
                description: 'Learn data science fundamentals with Python and R.',
                duration: '6 weeks',
                rating: 4.6,
                link: 'https://www.edx.org/course/introduction-to-data-science'
            },
            {
                title: 'Machine Learning Course',
                platform: 'Coursera',
                description: 'Andrew Ng\'s famous machine learning course from Stanford.',
                duration: '11 weeks',
                rating: 4.9,
                link: 'https://www.coursera.org/learn/machine-learning'
            },
            {
                title: 'Kaggle Learn',
                platform: 'Kaggle',
                description: 'Practical data science skills through micro-courses.',
                duration: 'Various',
                rating: 4.5,
                link: 'https://www.kaggle.com/learn'
            }
        ],
        'business': [
            {
                title: 'Introduction to Marketing',
                platform: 'Coursera',
                description: 'Learn marketing fundamentals from University of Pennsylvania.',
                duration: '4 weeks',
                rating: 4.6,
                link: 'https://www.coursera.org/learn/wharton-marketing'
            },
            {
                title: 'Entrepreneurship Specialization',
                platform: 'Coursera',
                description: 'Learn to launch and grow your own business.',
                duration: '4 months',
                rating: 4.7,
                link: 'https://www.coursera.org/specializations/wharton-entrepreneurship'
            },
            {
                title: 'Digital Marketing Course',
                platform: 'Google',
                description: 'Google\'s free digital marketing course with certification.',
                duration: '40 hours',
                rating: 4.5,
                link: 'https://learndigital.withgoogle.com/digitalgarage/course/digital-marketing'
            }
        ],
        'mathematics': [
            {
                title: 'Calculus One',
                platform: 'Coursera',
                description: 'Single variable calculus from Ohio State University.',
                duration: '16 weeks',
                rating: 4.8,
                link: 'https://www.coursera.org/learn/calculus1'
            },
            {
                title: 'Linear Algebra',
                platform: 'MIT OpenCourseWare',
                description: 'Gilbert Strang\'s famous linear algebra course.',
                duration: 'Self-paced',
                rating: 4.9,
                link: 'https://ocw.mit.edu/courses/mathematics/18-06-linear-algebra-spring-2010/'
            },
            {
                title: 'Statistics and Probability',
                platform: 'Khan Academy',
                description: 'Comprehensive statistics and probability course.',
                duration: 'Self-paced',
                rating: 4.6,
                link: 'https://www.khanacademy.org/math/statistics-probability'
            }
        ],
        'science': [
            {
                title: 'Introduction to Physics',
                platform: 'MIT OpenCourseWare',
                description: 'Classical mechanics from MIT.',
                duration: 'Self-paced',
                rating: 4.7,
                link: 'https://ocw.mit.edu/courses/physics/8-01sc-classical-mechanics-fall-2016/'
            },
            {
                title: 'Chemistry: The Central Science',
                platform: 'edX',
                description: 'General chemistry principles and applications.',
                duration: '15 weeks',
                rating: 4.5,
                link: 'https://www.edx.org/course/general-chemistry'
            },
            {
                title: 'Introduction to Engineering',
                platform: 'Coursera',
                description: 'Engineering fundamentals and problem-solving.',
                duration: '6 weeks',
                rating: 4.4,
                link: 'https://www.coursera.org/learn/engineering-mechanics'
            }
        ],
        'language': [
            {
                title: 'Duolingo',
                platform: 'Duolingo',
                description: 'Learn languages through gamified lessons.',
                duration: 'Self-paced',
                rating: 4.6,
                link: 'https://www.duolingo.com/'
            },
            {
                title: 'English Grammar and Style',
                platform: 'edX',
                description: 'Improve your English writing and grammar skills.',
                duration: '8 weeks',
                rating: 4.5,
                link: 'https://www.edx.org/course/english-grammar-and-style'
            },
            {
                title: 'Spanish for Beginners',
                platform: 'Coursera',
                description: 'Learn Spanish from University of California, Davis.',
                duration: '6 months',
                rating: 4.7,
                link: 'https://www.coursera.org/specializations/learn-spanish'
            }
        ],
        'arts': [
            {
                title: 'Introduction to Philosophy',
                platform: 'Coursera',
                description: 'Explore fundamental philosophical questions.',
                duration: '4 weeks',
                rating: 4.6,
                link: 'https://www.coursera.org/learn/philosophy'
            },
            {
                title: 'Art History',
                platform: 'Khan Academy',
                description: 'Comprehensive art history from ancient to modern.',
                duration: 'Self-paced',
                rating: 4.5,
                link: 'https://www.khanacademy.org/humanities/art-history'
            },
            {
                title: 'Creative Writing',
                platform: 'edX',
                description: 'Develop your creative writing skills.',
                duration: '8 weeks',
                rating: 4.4,
                link: 'https://www.edx.org/course/creative-writing'
            }
        ],
        'health': [
            {
                title: 'Introduction to Anatomy',
                platform: 'Coursera',
                description: 'Human anatomy fundamentals from University of Michigan.',
                duration: '5 weeks',
                rating: 4.8,
                link: 'https://www.coursera.org/learn/anatomy'
            },
            {
                title: 'Nutrition and Health',
                platform: 'edX',
                description: 'Learn about nutrition science and healthy eating.',
                duration: '6 weeks',
                rating: 4.5,
                link: 'https://www.edx.org/course/nutrition-and-health'
            },
            {
                title: 'Mental Health First Aid',
                platform: 'Mental Health First Aid',
                description: 'Learn to help someone experiencing a mental health crisis.',
                duration: '8 hours',
                rating: 4.7,
                link: 'https://www.mentalhealthfirstaid.org/'
            }
        ],
        'finance': [
            {
                title: 'Financial Markets',
                platform: 'Coursera',
                description: 'Learn about financial markets from Yale University.',
                duration: '7 weeks',
                rating: 4.6,
                link: 'https://www.coursera.org/learn/financial-markets-global'
            },
            {
                title: 'Personal Finance',
                platform: 'Khan Academy',
                description: 'Master personal finance and investing basics.',
                duration: 'Self-paced',
                rating: 4.5,
                link: 'https://www.khanacademy.org/college-careers-more/personal-finance'
            },
            {
                title: 'Introduction to Economics',
                platform: 'MIT OpenCourseWare',
                description: 'Microeconomics and macroeconomics principles.',
                duration: 'Self-paced',
                rating: 4.7,
                link: 'https://ocw.mit.edu/courses/economics/14-01-principles-of-microeconomics-fall-2018/'
            }
        ]
    };
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadJobs();
    setupEventListeners();
    initializeEncryption();
    initFormValidation();
    initNotifications();
    initTooltips();
    initProgressBars();
    addFloatingActionButton();
    initializeCourses();
    initializeEnhanced3DAnimations();
    initializeModernMouseAnimation();
});

// Search courses function
function searchCourses() {
    const selectedField = document.getElementById('courseField').value;
    const resultsContainer = document.getElementById('coursesResults');
    
    if (!selectedField) {
        resultsContainer.innerHTML = `
            <div class="no-selection">
                <i class="fas fa-graduation-cap"></i>
                <p>Please select a course field to search</p>
            </div>
        `;
        return;
    }
    
    const fieldCourses = courses[selectedField] || [];
    
    if (fieldCourses.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-selection">
                <i class="fas fa-search"></i>
                <p>No courses found for this field</p>
            </div>
        `;
        return;
    }
    
    // Create courses grid
    const coursesHTML = fieldCourses.map(course => `
        <div class="course-card">
            <div class="course-header">
                <span class="course-platform">${course.platform}</span>
            </div>
            <h3 class="course-title">${course.title}</h3>
            <p class="course-description">${course.description}</p>
            <div class="course-meta">
                <div class="course-duration">
                    <i class="fas fa-clock"></i>
                    ${course.duration}
                </div>
                <div class="course-rating">
                    <i class="fas fa-star"></i>
                    ${course.rating}
                </div>
            </div>
            <a href="${course.link}" target="_blank" class="course-link">
                <i class="fas fa-external-link-alt"></i>
                Start Learning
            </a>
        </div>
    `).join('');
    
    resultsContainer.innerHTML = `
        <div class="courses-grid">
            ${coursesHTML}
        </div>
    `;
    
    // Add 3D effects to new course cards
    document.querySelectorAll('.course-card').forEach(card => {
        card.addEventListener('mousemove', handle3DCardMove);
        card.addEventListener('mouseleave', handle3DCardLeave);
    });
}

// Initialize application
function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
    
    // Initialize 3D effects
    initialize3DEffects();
    
    // Setup smooth scrolling
    setupSmoothScrolling();
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleJobFilter);
    });
    
    // Form submissions
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('postJobForm').addEventListener('submit', handleJobPost);
    
    // Chat input
    document.getElementById('messageInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// Initialize 3D effects
function initialize3DEffects() {
    // Add mouse tracking for 3D card effects
    document.querySelectorAll('.card-3d, .job-card').forEach(card => {
        card.addEventListener('mousemove', handle3DCardMove);
        card.addEventListener('mouseleave', handle3DCardLeave);
    });
    
    // Add parallax effect to floating shapes
    window.addEventListener('mousemove', handleParallax);
    
    // Add scroll animations
    window.addEventListener('scroll', handleScrollAnimations);
}

// Handle 3D card movement
function handle3DCardMove(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
}

// Handle 3D card leave
function handle3DCardLeave(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
}

// Handle parallax effect
function handleParallax(e) {
    const shapes = document.querySelectorAll('.shape');
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    shapes.forEach((shape, index) => {
        const speed = (index + 1) * 0.5;
        const xPos = (x - 0.5) * speed * 50;
        const yPos = (y - 0.5) * speed * 50;
        
        shape.style.transform = `translate(${xPos}px, ${yPos}px)`;
    });
}

// Handle scroll animations
function handleScrollAnimations() {
    const elements = document.querySelectorAll('.job-card, .section-header');
    
    elements.forEach(element => {
        const rect = element.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// Setup smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Navigation handler
function handleNavigation(e) {
    e.preventDefault();
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to clicked link
    e.target.classList.add('active');
    
    // Scroll to section
    const href = e.target.getAttribute('href');
    if (href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    }
}

// Job filter handler
function handleJobFilter(e) {
    const category = e.target.dataset.category;
    
    // Update active filter
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');
    
    // Filter jobs
    filterJobs(category);
}

// Filter jobs by category
function filterJobs(category) {
    const jobCards = document.querySelectorAll('.job-card');
    
    jobCards.forEach(card => {
        const jobCategory = card.dataset.category;
        
        if (category === 'all' || jobCategory === category) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.5s ease';
        } else {
            card.style.display = 'none';
        }
    });
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Add entrance animation
        setTimeout(() => {
            modal.querySelector('.modal-content').style.transform = 'translate(-50%, -50%) scale(1)';
        }, 10);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset forms
        const forms = modal.querySelectorAll('form');
        forms.forEach(form => form.reset());
    }
}

function switchModal(currentModalId, targetModalId) {
    closeModal(currentModalId);
    setTimeout(() => {
        openModal(targetModalId);
    }, 300);
}

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading"></div> Logging in...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // In a real app, this would be an API call
        const user = {
            id: Date.now(),
            email: email,
            name: email.split('@')[0],
            type: 'student' // Default to student, will be updated if user exists in localStorage
        };

        // In a real app, you'd verify credentials against a backend.
        // For this demo, we'll check if a user with this email exists in localStorage
        // and use their stored type.
        const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
        const existingUser = storedUsers.find(u => u.email === email);

        if (existingUser) {
            user.type = existingUser.userType;
        } else {
            // If user doesn't exist, create a new one and add to storedUsers
            // This is a simplified approach for demonstration purposes
            storedUsers.push(user);
            localStorage.setItem('users', JSON.stringify(storedUsers));
        }
        
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        updateUIForLoggedInUser();
        closeModal('loginModal');
        showMessage('Login successful!', 'success');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

function handleSignup(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('signupEmail').value,
        university: document.getElementById('university').value,
        major: document.getElementById('major').value,
        userType: document.getElementById('userType').value,
        password: document.getElementById('signupPassword').value
    };
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading"></div> Creating account...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        const user = {
            id: Date.now(),
            ...userData,
            name: `${userData.firstName} ${userData.lastName}`,
            type: userData.userType // Ensure userType is stored
        };

        let storedUsers = JSON.parse(localStorage.getItem('users')) || [];
        storedUsers.push(user);
        localStorage.setItem('users', JSON.stringify(storedUsers));
        
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        updateUIForLoggedInUser();
        closeModal('signupModal');
        showMessage('Account created successfully!', 'success');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUIForLoggedOutUser();
    showMessage('Logged out successfully!', 'success');
}

function updateUIForLoggedInUser() {
    const navActions = document.querySelector('.nav-actions');
    navActions.innerHTML = `
        <span class="user-greeting">Hello, ${currentUser.name}!</span>
        <button class="btn-secondary" onclick="logout()">Logout</button>
    `;
}

function updateUIForLoggedOutUser() {
    const navActions = document.querySelector('.nav-actions');
    navActions.innerHTML = `
        <button class="btn-secondary" onclick="openModal('loginModal')">Login</button>
        <button class="btn-primary" onclick="openModal('signupModal')">Sign Up</button>
    `;
}

// Job posting function
function handleJobPost(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showMessage('Please login to post a job', 'error');
        return;
    }
    
    const jobData = {
        id: Date.now(),
        title: document.getElementById('jobTitle').value,
        category: document.getElementById('jobCategory').value,
        description: document.getElementById('jobDescription').value,
        budget: parseFloat(document.getElementById('jobBudget').value),
        deadline: document.getElementById('jobDeadline').value,
        skills: document.getElementById('jobSkills').value.split(',').map(s => s.trim()),
        employer: currentUser,
        postedAt: new Date().toISOString(),
        status: 'open'
    };
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading"></div> Posting job...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        jobs.push(jobData);
        localStorage.setItem('jobs', JSON.stringify(jobs));
        
        addJobToGrid(jobData);
        closeModal('postJobModal');
        showMessage('Job posted successfully!', 'success');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Load jobs
function loadJobs() {
    // Load from localStorage or use sample data
    const savedJobs = localStorage.getItem('jobs');
    if (savedJobs) {
        jobs = JSON.parse(savedJobs);
    } else {
        // Sample jobs
        jobs = [
            {
                id: 1,
                title: 'React Frontend Developer',
                category: 'development',
                description: 'Build a modern e-commerce website using React and TypeScript. Need someone with experience in responsive design and API integration.',
                budget: 500,
                deadline: '2024-02-15',
                skills: ['React', 'TypeScript', 'CSS', 'API Integration'],
                employer: { name: 'TechStart Inc.', email: 'hr@techstart.com' },
                postedAt: '2024-01-15T10:00:00Z',
                status: 'open'
            },
            {
                id: 2,
                title: 'UI/UX Design for Mobile App',
                category: 'design',
                description: 'Design a clean and intuitive interface for a fitness tracking mobile app. Looking for modern design principles and user-centered approach.',
                budget: 350,
                deadline: '2024-02-20',
                skills: ['Figma', 'UI Design', 'UX Research', 'Mobile Design'],
                employer: { name: 'FitLife Studios', email: 'design@fitlife.com' },
                postedAt: '2024-01-16T14:30:00Z',
                status: 'open'
            },
            {
                id: 3,
                title: 'Content Writing for Blog',
                category: 'writing',
                description: 'Write 10 SEO-optimized blog posts about sustainable living. Each post should be 1000-1500 words with engaging content and proper research.',
                budget: 200,
                deadline: '2024-02-25',
                skills: ['Content Writing', 'SEO', 'Research', 'WordPress'],
                employer: { name: 'Green Earth Blog', email: 'editor@greenearth.com' },
                postedAt: '2024-01-17T09:15:00Z',
                status: 'open'
            },
            {
                id: 4,
                title: 'Math Tutoring Sessions',
                category: 'tutoring',
                description: 'Provide online tutoring for high school calculus students. Need someone patient and experienced in explaining complex mathematical concepts.',
                budget: 25,
                deadline: '2024-03-01',
                skills: ['Mathematics', 'Teaching', 'Online Tutoring', 'Calculus'],
                employer: { name: 'EduConnect', email: 'tutors@educonnect.com' },
                postedAt: '2024-01-18T16:45:00Z',
                status: 'open'
            }
        ];
        localStorage.setItem('jobs', JSON.stringify(jobs));
    }
    
    // Display jobs
    const jobsGrid = document.getElementById('jobsGrid');
    jobsGrid.innerHTML = '';
    
    jobs.forEach(job => {
        addJobToGrid(job);
    });
}

// Add job to grid
function addJobToGrid(job) {
    const jobsGrid = document.getElementById('jobsGrid');
    
    const jobCard = document.createElement('div');
    jobCard.className = 'job-card';
    jobCard.dataset.category = job.category;
    jobCard.onclick = () => openJobDetails(job);
    
    const skillsHTML = job.skills.map(skill => 
        `<span class="skill-tag">${skill}</span>`
    ).join('');
    
    const deadlineDate = new Date(job.deadline).toLocaleDateString();
    
    jobCard.innerHTML = `
        <div class="job-header">
            <div>
                <h3 class="job-title">${job.title}</h3>
                <p class="job-employer">by ${job.employer.name}</p>
            </div>
            <span class="job-category">${job.category}</span>
        </div>
        <p class="job-description">${job.description.substring(0, 120)}...</p>
        <div class="job-skills">
            ${skillsHTML}
        </div>
        <div class="job-footer">
            <span class="job-budget">₹${job.budget}</span>
            <span class="job-deadline">Due: ${deadlineDate}</span>
        </div>
    `;
    
    jobsGrid.appendChild(jobCard);
    
    // Add 3D effect to new job card
    jobCard.addEventListener('mousemove', handle3DCardMove);
    jobCard.addEventListener('mouseleave', handle3DCardLeave);
}

// Open job details
function openJobDetails(job) {
    const modal = document.getElementById('jobDetailsModal');
    const title = document.getElementById('jobDetailsTitle');
    const content = document.getElementById('jobDetailsContent');
    
    title.textContent = job.title;
    
    const skillsHTML = job.skills.map(skill => 
        `<span class="skill-tag">${skill}</span>`
    ).join('');
    
    const deadlineDate = new Date(job.deadline).toLocaleDateString();
    const postedDate = new Date(job.postedAt).toLocaleDateString();
    
    content.innerHTML = `
        <div class="job-details">
            <div class="job-meta">
                <p><strong>Category:</strong> ${job.category}</p>
                <p><strong>Posted:</strong> ${postedDate}</p>
                <p><strong>Deadline:</strong> ${deadlineDate}</p>
                <p><strong>Budget:</strong> ₹${job.budget}</p>
            </div>
            
            <div class="job-description-full">
                <h4>Description</h4>
                <p>${job.description}</p>
            </div>
            
            <div class="job-skills-full">
                <h4>Required Skills</h4>
                <div class="job-skills">
                    ${skillsHTML}
                </div>
            </div>
            
            <div class="employer-info">
                <h4>Employer Information</h4>
                <p><strong>Name:</strong> ${job.employer.name}</p>
                <p><strong>Email:</strong> ${job.employer.email}</p>
            </div>
            
            ${currentUser && currentUser.type === 'student' ? `
                <div class="job-actions">
                    <button class="btn-primary" onclick="applyForJob(${job.id})">
                        <i class="fas fa-paper-plane"></i>
                        Apply for Job
                    </button>
                    <button class="btn-secondary" onclick="openChat(${job.id})">
                        <i class="fas fa-comments"></i>
                        Message Employer
                    </button>
                </div>
            ` : ''}
            
            ${currentUser && job.employer.email === currentUser.email ? `
                <div class="payment-section">
                    <h4>Payment Setup</h4>
                    <p>Set up secure payment for this job</p>
                    <button class="btn-primary" onclick="setupPayment(${job.id})">
                        <i class="fas fa-credit-card"></i>
                        Setup Payment
                    </button>
                </div>
            ` : ''}

            ${currentUser && job.employer.email === currentUser.email ? `
                <div class="job-actions mt-4">
                    <button class="btn-secondary btn-full" onclick="deleteJob(${job.id})">
                        <i class="fas fa-trash"></i>
                        Delete Job
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    openModal('jobDetailsModal');
}

// Apply for job
function applyForJob(jobId) {
    if (!currentUser) {
        showMessage('Please login to apply for jobs', 'error');
        return;
    }
    
    // In a real app, this would send an application to the employer
    showMessage('Application sent successfully!', 'success');
    closeModal('jobDetailsModal');
}

// Delete job
function deleteJob(jobId) {
    if (!currentUser || currentUser.type !== 'employer') {
        showMessage('You are not authorized to delete this job.', 'error');
        return;
    }

    let jobs = JSON.parse(localStorage.getItem('jobs')) || [];
    const jobToDelete = jobs.find(job => job.id === jobId);

    if (jobToDelete && jobToDelete.employer.email === currentUser.email) {
        if (confirm('Are you sure you want to delete this job?')) {
            jobs = jobs.filter(job => job.id !== jobId);
            localStorage.setItem('jobs', JSON.stringify(jobs));
            showMessage('Job deleted successfully!', 'success');
            closeModal('jobDetailsModal');
            displayJobs(); // Refresh the job list
        }
    } else {
        showMessage('You can only delete jobs you have posted.', 'error');
    }
}

// Chat functions
function openChat(jobId) {
    if (!currentUser) {
        showMessage('Please login to start a chat', 'error');
        return;
    }
    
    closeModal('jobDetailsModal');
    openModal('chatModal');
    
    // Load chat messages for this job
    loadChatMessages(jobId);
}

function loadChatMessages(jobId) {
    const chatMessages = document.getElementById('chatMessages');
    
    // Sample messages (in a real app, these would be loaded from a server)
    const messages = [
        {
            id: 1,
            sender: 'employer',
            message: 'Hi! I saw your interest in this project. Do you have experience with React?',
            timestamp: new Date(Date.now() - 3600000)
        },
        {
            id: 2,
            sender: 'student',
            message: 'Yes, I have 2 years of experience with React and have built several projects.',
            timestamp: new Date(Date.now() - 3000000)
        }
    ];
    
    chatMessages.innerHTML = '';
    
    messages.forEach(msg => {
        addMessageToChat(msg.message, msg.sender === 'student' ? 'sent' : 'received');
    });
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Encrypt message before sending
    const encryptedMessage = encryptMessage(message);
    
    // Add to chat
    addMessageToChat(message, 'sent');
    
    // Clear input
    input.value = '';
    
    // Simulate response (in a real app, this would be real-time)
    setTimeout(() => {
        const responses = [
            'Thanks for your message!',
            'That sounds great!',
            'When can you start?',
            'Do you have any questions about the project?'
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addMessageToChat(randomResponse, 'received');
    }, 1000);
}

function addMessageToChat(message, type) {
    const chatMessages = document.getElementById('chatMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Encryption functions
function initializeEncryption() {
    // Generate a simple encryption key (in a real app, use proper cryptography)
    encryptionKey = generateEncryptionKey();
}

function generateEncryptionKey() {
    // Simple key generation (use proper crypto libraries in production)
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function encryptMessage(message) {
    // Simple encryption (use proper encryption in production)
    return btoa(message + encryptionKey);
}

function decryptMessage(encryptedMessage) {
    // Simple decryption (use proper decryption in production)
    try {
        const decoded = atob(encryptedMessage);
        return decoded.replace(encryptionKey, '');
    } catch (e) {
        return encryptedMessage;
    }
}

// Payment functions
function setupPayment(jobId) {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    
    const platformFee = job.budget * 0.05; // 5% platform fee
    const totalAmount = job.budget + platformFee;
    
    const paymentHTML = `
        <div class="payment-modal">
            <h3>Payment Setup</h3>
            <div class="payment-summary">
                <div class="payment-row">
                    <span>Job Budget:</span>
                    <span>₹${job.budget.toFixed(2)}</span>
                </div>
                <div class="payment-row">
                    <span>Platform Fee (5%):</span>
                    <span>₹${platformFee.toFixed(2)}</span>
                </div>
                <div class="payment-row payment-total">
                    <span>Total Amount:</span>
                    <span>₹${totalAmount.toFixed(2)}</span>
                </div>
            </div>
            
            <div class="payment-form">
                <div class="form-group">
                    <label>Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxlength="19">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="text" placeholder="MM/YY" maxlength="5">
                    </div>
                    <div class="form-group">
                        <label>CVV</label>
                        <input type="text" placeholder="123" maxlength="3">
                    </div>
                </div>
                <div class="form-group">
                    <label>Cardholder Name</label>
                    <input type="text" placeholder="John Doe">
                </div>
                
                <button class="btn-primary btn-full" onclick="processPayment(${jobId})">
                    <i class="fas fa-lock"></i>
                    Secure Payment - ₹${totalAmount.toFixed(2)}
                </button>
            </div>
        </div>
    `;
    
    const content = document.getElementById('jobDetailsContent');
    content.innerHTML = paymentHTML;
}

function processPayment(jobId) {
    // Simulate payment processing
    showMessage('Processing payment...', 'info');
    
    setTimeout(() => {
        showMessage('Payment processed successfully! Funds will be held in escrow until job completion.', 'success');
        closeModal('jobDetailsModal');
    }, 2000);
}

// Form validation system
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            // Add focus/blur effects
            input.addEventListener('focus', function() {
                this.closest('.form-group').classList.add('focused');
            });
            
            input.addEventListener('blur', function() {
                this.closest('.form-group').classList.remove('focused');
                validateField(this);
            });
            
            // Real-time validation
            input.addEventListener('input', function() {
                validateField(this);
            });
        });
        
        // Form submission validation
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (validateForm(this)) {
                handleFormSubmission(this);
            }
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    const type = field.type;
    const required = field.hasAttribute('required');
    let isValid = true;
    let message = '';
    
    // Remove existing error styling
    field.classList.remove('error');
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Required field validation
    if (required && !value) {
        isValid = false;
        message = 'This field is required';
    }
    
    // Email validation
    else if (type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            message = 'Please enter a valid email address';
        }
        // Student email validation
        if (field.id === 'signup-email' && !value.includes('.edu')) {
            isValid = false;
            message = 'Please use your student email (.edu domain)';
        }
    }
    
    // Password validation
    else if (type === 'password' && value) {
        if (value.length < 8) {
            isValid = false;
            message = 'Password must be at least 8 characters long';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
            isValid = false;
            message = 'Password must contain uppercase, lowercase, and number';
        }
    }
    
    // Student ID validation
    else if (field.id === 'signup-student-id' && value) {
        if (!/^[A-Z0-9]{6,12}$/.test(value)) {
            isValid = false;
            message = 'Student ID must be 6-12 alphanumeric characters';
        }
    }
    
    // Phone validation
    else if (type === 'tel' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            isValid = false;
            message = 'Please enter a valid phone number';
        }
    }
    
    // Show error if invalid
    if (!isValid) {
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.color = '#f87171';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '0.25rem';
        field.parentNode.appendChild(errorDiv);
    }
    
    return isValid;
}

function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    // Check terms and conditions for signup
    if (form.id === 'signup-form') {
        const termsCheckbox = form.querySelector('#terms-checkbox');
        if (termsCheckbox && !termsCheckbox.checked) {
            showNotification('Please accept the terms and conditions', 'error');
            isValid = false;
        }
    }
    
    return isValid;
}

function handleFormSubmission(form) {
    const formData = new FormData(form);
    const formType = form.id;
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Processing...';
    submitBtn.disabled = true;
    
    // Simulate form processing
    setTimeout(() => {
        switch (formType) {
            case 'signup-form':
                handleSignup(formData);
                break;
            case 'login-form':
                handleLogin(formData);
                break;
            case 'job-form':
                handleJobPosting(formData);
                break;
            case 'application-form':
                handleJobApplication(formData);
                break;
            default:
                showNotification('Form submitted successfully!', 'success');
        }
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Notification system
function initNotifications() {
    // Create notification container if it doesn't exist
    if (!document.querySelector('.notification-container')) {
        const container = document.createElement('div');
        container.className = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 100px;
            right: 2rem;
            z-index: 2000;
            pointer-events: none;
        `;
        document.body.appendChild(container);
    }
}

function showNotification(message, type = 'info', duration = 5000) {
    const container = document.querySelector('.notification-container');
    const notification = document.createElement('div');
    
    notification.className = `notification ${type}`;
    notification.style.pointerEvents = 'auto';
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                type === 'warning' ? 'fa-exclamation-triangle' :
                'fa-info-circle'
            }"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: none;
                border: none;
                color: inherit;
                cursor: pointer;
                margin-left: auto;
                padding: 0;
                font-size: 1.2rem;
            ">&times;</button>
        </div>
    `;
    
    container.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto remove
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Tooltip system
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.classList.add('tooltip');
    });
}

// Progress bar system
function initProgressBars() {
    const progressBars = document.querySelectorAll('.progress-bar');
    
    progressBars.forEach(bar => {
        const fill = bar.querySelector('.progress-fill');
        const targetWidth = fill.dataset.progress || '0';
        
        // Animate progress bar
        setTimeout(() => {
            fill.style.width = targetWidth + '%';
        }, 500);
    });
}

// Floating Action Button
function addFloatingActionButton() {
    const fab = document.createElement('button');
    fab.className = 'fab tooltip';
    fab.setAttribute('data-tooltip', 'Post a Job');
    fab.innerHTML = '<i class="fas fa-plus"></i>';
    
    fab.addEventListener('click', () => {
        if (currentUser) {
            openModal('job-modal');
        } else {
            showNotification('Please login to post a job', 'warning');
            openModal('login-modal');
        }
    });
    
    document.body.appendChild(fab);
}

// Utility functions
function showMessage(message, type = 'info') {
    // Use the new notification system
    showNotification(message, type);
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .job-card {
        opacity: 0;
        transform: translateY(30px);
        animation: fadeInUp 0.6s ease forwards;
    }
    
    .job-card:nth-child(1) { animation-delay: 0.1s; }
    .job-card:nth-child(2) { animation-delay: 0.2s; }
    .job-card:nth-child(3) { animation-delay: 0.3s; }
    .job-card:nth-child(4) { animation-delay: 0.4s; }
`;
document.head.appendChild(style);

// Enhanced user profile management
function updateUserProfile(profileData) {
    if (!currentUser) {
        showNotification('Please login first', 'error');
        return;
    }
    
    // Update user data
    Object.assign(currentUser, profileData);
    
    // Save to localStorage
    const users = JSON.parse(localStorage.getItem('studygig_users') || '[]');
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('studygig_users', JSON.stringify(users));
    }
    
    showNotification('Profile updated successfully!', 'success');
    closeModal('profile-modal');
}

// Enhanced job application system
function handleJobApplication(formData) {
    if (!currentUser) {
        showNotification('Please login to apply for jobs', 'error');
        return;
    }
    
    const jobId = formData.get('job-id');
    const coverLetter = formData.get('cover-letter');
    const portfolio = formData.get('portfolio');
    
    // Create application object
    const application = {
        id: Date.now(),
        jobId: jobId,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        applicantEmail: currentUser.email,
        coverLetter: coverLetter,
        portfolio: portfolio,
        appliedAt: new Date().toISOString(),
        status: 'pending'
    };
    
    // Save application
    const applications = JSON.parse(localStorage.getItem('studygig_applications') || '[]');
    applications.push(application);
    localStorage.setItem('studygig_applications', JSON.stringify(applications));
    
    showNotification('Application submitted successfully!', 'success');
    closeModal('application-modal');
    
    // Update job card to show applied status
    const jobCard = document.querySelector(`[data-job-id="${jobId}"]`);
    if (jobCard) {
        const applyBtn = jobCard.querySelector('.apply-btn');
        if (applyBtn) {
            applyBtn.textContent = 'Applied';
            applyBtn.disabled = true;
            applyBtn.style.background = '#4ade80';
        }
    }
}

// Enhanced search and filtering
function enhancedJobSearch(query, filters = {}) {
    const jobs = JSON.parse(localStorage.getItem('studygig_jobs') || '[]');
    
    let filteredJobs = jobs.filter(job => {
        // Text search
        const searchMatch = !query || 
            job.title.toLowerCase().includes(query.toLowerCase()) ||
            job.description.toLowerCase().includes(query.toLowerCase()) ||
            job.skills.some(skill => skill.toLowerCase().includes(query.toLowerCase()));
        
        // Category filter
        const categoryMatch = !filters.category || job.category === filters.category;
        
        // Budget filter
        const budgetMatch = !filters.minBudget || job.budget >= filters.minBudget;
        
        // Duration filter
        const durationMatch = !filters.duration || job.duration === filters.duration;
        
        // Location filter
        const locationMatch = !filters.location || 
            job.location.toLowerCase().includes(filters.location.toLowerCase());
        
        return searchMatch && categoryMatch && budgetMatch && durationMatch && locationMatch;
    });
    
    // Sort results
    if (filters.sortBy) {
        filteredJobs.sort((a, b) => {
            switch (filters.sortBy) {
                case 'budget-high':
                    return b.budget - a.budget;
                case 'budget-low':
                    return a.budget - b.budget;
                case 'newest':
                    return new Date(b.postedAt) - new Date(a.postedAt);
                case 'oldest':
                    return new Date(a.postedAt) - new Date(b.postedAt);
                default:
                    return 0;
            }
        });
    }
    
    return filteredJobs;
}

// Real-time chat enhancements
function initializeEnhancedChat() {
    const chatContainer = document.querySelector('.chat-messages');
    if (!chatContainer) return;
    
    // Add typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator';
    typingIndicator.style.display = 'none';
    typingIndicator.innerHTML = `
        <div class="typing-dots">
            <span></span><span></span><span></span>
        </div>
        <span>User is typing...</span>
    `;
    chatContainer.appendChild(typingIndicator);
    
    // Add file sharing capability
    const chatInput = document.querySelector('.chat-input input');
    if (chatInput) {
        // Add file upload button
        const fileBtn = document.createElement('button');
        fileBtn.innerHTML = '<i class="fas fa-paperclip"></i>';
        fileBtn.className = 'file-upload-btn';
        fileBtn.style.cssText = `
            background: none;
            border: none;
            color: #667eea;
            cursor: pointer;
            padding: 0.5rem;
            margin-right: 0.5rem;
        `;
        
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.style.display = 'none';
        fileInput.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif';
        
        fileBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', handleFileUpload);
        
        chatInput.parentNode.insertBefore(fileBtn, chatInput);
        chatInput.parentNode.insertBefore(fileInput, chatInput);
    }
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size must be less than 10MB', 'error');
        return;
    }
    
    // Simulate file upload
    showNotification('File uploaded successfully!', 'success');
    
    // Add file message to chat
    const chatMessages = document.querySelector('.chat-messages');
    const fileMessage = document.createElement('div');
    fileMessage.className = 'message sent';
    fileMessage.innerHTML = `
        <div class="file-message">
            <i class="fas fa-file"></i>
            <span>${file.name}</span>
            <small>(${(file.size / 1024).toFixed(1)} KB)</small>
        </div>
        <small class="message-time">${new Date().toLocaleTimeString()}</small>
    `;
    
    chatMessages.appendChild(fileMessage);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Performance monitoring
function initPerformanceMonitoring() {
    // Monitor page load time
    window.addEventListener('load', () => {
        const loadTime = performance.now();
        console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        
        if (loadTime > 3000) {
            console.warn('Page load time is slow. Consider optimizing.');
        }
    });
    
    // Monitor memory usage
    if ('memory' in performance) {
        setInterval(() => {
            const memory = performance.memory;
            if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
                console.warn('High memory usage detected');
            }
        }, 30000);
    }
}

// Accessibility enhancements
function initAccessibility() {
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        // ESC to close modals
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                closeModal(openModal.id);
            }
        }
        
        // Enter to submit forms
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            const form = e.target.closest('form');
            if (form) {
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn && !submitBtn.disabled) {
                    submitBtn.click();
                }
            }
        }
    });
    
    // Add focus indicators
    document.addEventListener('focusin', (e) => {
        if (e.target.matches('button, input, textarea, select, a')) {
            e.target.style.outline = '2px solid #667eea';
            e.target.style.outlineOffset = '2px';
        }
    });
    
    document.addEventListener('focusout', (e) => {
        e.target.style.outline = '';
        e.target.style.outlineOffset = '';
    });
}

// Initialize enhanced features
function initializeEnhancedFeatures() {
    initializeEnhancedChat();
    initPerformanceMonitoring();
    initAccessibility();
}

// Initialize service worker for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Call enhanced features initialization
document.addEventListener('DOMContentLoaded', () => {
    initializeEnhancedFeatures();
});

// Enhanced 3D Animations
function initializeEnhanced3DAnimations() {
    // Add parallax effect to hero section
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        });
    }
    
    // Enhanced floating animations for existing elements
    const floatingCards = document.querySelectorAll('.floating-card');
    floatingCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.5}s`;
        
        // Add mouse interaction
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-20px) rotateX(10deg) rotateY(10deg) scale(1.05)';
            card.style.transition = 'transform 0.3s ease';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.3s ease';
        });
    });
    
    // Enhanced shape animations
    const shapes = document.querySelectorAll('.shape');
    shapes.forEach((shape, index) => {
        shape.addEventListener('mouseenter', () => {
            shape.style.transform = 'scale(1.2) rotateZ(180deg)';
            shape.style.transition = 'transform 0.5s ease';
        });
        
        shape.addEventListener('mouseleave', () => {
            shape.style.transform = '';
            shape.style.transition = 'transform 0.5s ease';
        });
    });
    
    // Add tilt effect to job cards
    const jobCards = document.querySelectorAll('.job-card');
    jobCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
    
    // Add floating animation to navigation items
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link, index) => {
        link.addEventListener('mouseenter', () => {
            link.style.transform = 'translateY(-3px) scale(1.05)';
            link.style.transition = 'transform 0.2s ease';
        });
        
        link.addEventListener('mouseleave', () => {
            link.style.transform = 'translateY(0) scale(1)';
            link.style.transition = 'transform 0.2s ease';
        });
    });
    
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
    buttons.forEach(button => {
        button.addEventListener('click', (e) => {
            const ripple = document.createElement('span');
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            button.style.position = 'relative';
            button.style.overflow = 'hidden';
            button.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // Add CSS for ripple animation
    if (!document.querySelector('#ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Modern Mouse Animation
function initializeModernMouseAnimation() {
    const modernMouseBtn = document.querySelector('.modern-mouse-btn');
    if (!modernMouseBtn) return;
    
    // Add click event with enhanced animation
    modernMouseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Create explosion effect
        const explosion = document.createElement('div');
        explosion.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 100px;
            height: 100px;
            background: radial-gradient(circle, rgba(102, 126, 234, 0.8) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(-50%, -50%) scale(0);
            animation: explode 0.6s ease-out;
            pointer-events: none;
            z-index: 1000;
        `;
        
        modernMouseBtn.style.position = 'relative';
        modernMouseBtn.appendChild(explosion);
        
        // Add particles effect
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            const angle = (i * 45) * Math.PI / 180;
            const distance = 50;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            
            particle.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                width: 4px;
                height: 4px;
                background: #667eea;
                border-radius: 50%;
                transform: translate(-50%, -50%);
                animation: particle-${i} 0.8s ease-out forwards;
                pointer-events: none;
                z-index: 1001;
            `;
            
            modernMouseBtn.appendChild(particle);
            
            // Create unique animation for each particle
            const keyframes = `
                @keyframes particle-${i} {
                    0% {
                        transform: translate(-50%, -50%) scale(1);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(0);
                        opacity: 0;
                    }
                }
            `;
            
            if (!document.querySelector(`#particle-${i}-styles`)) {
                const style = document.createElement('style');
                style.id = `particle-${i}-styles`;
                style.textContent = keyframes;
                document.head.appendChild(style);
            }
        }
        
        // Clean up after animation
        setTimeout(() => {
            explosion.remove();
            modernMouseBtn.querySelectorAll('div').forEach(particle => {
                if (particle !== explosion) particle.remove();
            });
        }, 800);
        
        // Show success message
        showNotification('Welcome to StudyGig! 🚀', 'success');
        
        // Smooth scroll to jobs section
        setTimeout(() => {
            document.querySelector('#jobs').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 600);
    });
    
    // Add explosion animation CSS
    if (!document.querySelector('#explosion-styles')) {
        const style = document.createElement('style');
        style.id = 'explosion-styles';
        style.textContent = `
            @keyframes explode {
                0% {
                    transform: translate(-50%, -50%) scale(0);
                    opacity: 1;
                }
                50% {
                    transform: translate(-50%, -50%) scale(1.2);
                    opacity: 0.8;
                }
                100% {
                    transform: translate(-50%, -50%) scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add magnetic effect
    modernMouseBtn.addEventListener('mousemove', (e) => {
        const rect = modernMouseBtn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        const distance = Math.sqrt(x * x + y * y);
        const maxDistance = 100;
        
        if (distance < maxDistance) {
            const strength = (maxDistance - distance) / maxDistance;
            const moveX = x * strength * 0.3;
            const moveY = y * strength * 0.3;
            
            modernMouseBtn.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.05)`;
        }
    });
    
    modernMouseBtn.addEventListener('mouseleave', () => {
        modernMouseBtn.style.transform = 'translate(0, 0) scale(1)';
    });
}