// This is the single, complete script for the entire application.

document.addEventListener('DOMContentLoaded', () => {

    // --- MOCK USER DATABASE ---
    const mockUsers = [
        { username: 'admin', password: 'admin123', name: 'Admin User', role: 'admin' },
        { username: 'organizer', password: 'org123', name: 'Organizer User', role: 'organizer' },
        { username: 'student', password: 'student123', name: 'Student User', role: 'participant' },
    ];

    // --- RANDOM EVENT DATA GENERATOR ---
    const eventTitles = ['AI & Machine Learning Summit', 'Inter-College Cricket Tournament', 'Annual Cultural Fest', 'Hackathon 48hrs', 'Web Development Workshop', 'Public Speaking Competition', 'Photography Exhibition', 'Startup Pitch Day'];
    const venues = ['Main Auditorium', 'Sports Ground', 'Open Air Theatre', 'Lab Building 301', 'Conference Hall A', 'Seminar Room 5'];
    
    function generateRandomEvents(count) {
        const events = [];
        for (let i = 0; i < count; i++) {
            const date = new Date();
            date.setDate(date.getDate() + Math.floor(Math.random() * 60) - 10); // Random date within 60 days
            const capacity = Math.floor(Math.random() * 400) + 50; // Capacity between 50 and 450
            const registered = Math.floor(Math.random() * capacity);
            const isDraft = Math.random() > 0.7; // 30% chance of being a draft

            events.push({
                id: i + 1,
                title: eventTitles[Math.floor(Math.random() * eventTitles.length)],
                date: date.toISOString(),
                venue: venues[Math.floor(Math.random() * venues.length)],
                capacity: capacity,
                registered: registered,
                description: "An exciting event focused on innovation, creativity, and competition. Don't miss out!",
                status: isDraft ? 'draft' : 'published',
                organizer: Math.random() > 0.5 ? 'Organizer User' : 'Admin User'
            });
        }
        return events;
    }

    // Start with some random data
    let mockEvents = generateRandomEvents(8);

    // --- DOM ELEMENTS ---
    const loginContainer = document.getElementById('login-container');
    const dashboardContainer = document.getElementById('dashboard-container');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logoutBtn');
    const sidebarNav = document.querySelector('.sidebar-nav');
    const contentViews = document.querySelectorAll('.content-view');
    const pageTitle = document.getElementById('pageTitle');
    const modal = document.getElementById('eventModal');
    const modalBody = document.getElementById('modalBody');
    const closeBtn = document.querySelector('.close-btn');
    const createEventForm = document.getElementById('create-event-form'); // Make sure this ID matches HTML

    // --- STATE MANAGEMENT ---
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));

    // --- VIEW FUNCTIONS ---
    function showLogin() {
        loginContainer.classList.remove('active');
        dashboardContainer.classList.remove('active');
        loginContainer.style.display = 'block';
        dashboardContainer.style.display = 'none';
        loginContainer.classList.add('active');
    }

    function showDashboard() {
        if (!currentUser) { showLogin(); return; }
        loginContainer.classList.remove('active');
        dashboardContainer.classList.remove('active');
        loginContainer.style.display = 'none';
        dashboardContainer.style.display = 'block';
        dashboardContainer.classList.add('active');
        updateUIForRole();
        showView('dashboard');
    }
    
    function updateUIForRole() {
        document.getElementById('userRoleName').textContent = `${currentUser.name} (${currentUser.role})`;
        const roleSpecificLinks = document.querySelectorAll('.role-specific');
        roleSpecificLinks.forEach(link => {
            const allowedRoles = link.dataset.roles.split(',');
            link.style.display = allowedRoles.includes(currentUser.role) ? 'block' : 'none';
        });
        populateDashboardView();
    }
    
    function populateDashboardView() {
        const dashboardView = document.getElementById('dashboard-view');
        const myEvents = mockEvents.filter(e => e.organizer === currentUser.name);
        const upcomingEvents = mockEvents.filter(e => e.status === 'published' && new Date(e.date) > new Date());

        if (currentUser.role === 'admin') {
            dashboardView.innerHTML = `<h2>Admin Overview</h2><div class="stats-grid"><div class="stat-card"><h3>Total Events</h3><p>${mockEvents.length}</p></div><div class="stat-card"><h3>Pending Approval</h3><p>${mockEvents.filter(e => e.status === 'draft').length}</p></div></div>`;
        } else if (currentUser.role === 'organizer') {
            dashboardView.innerHTML = `<h2>Organizer Dashboard</h2><div class="stats-grid"><div class="stat-card"><h3>My Events</h3><p>${myEvents.length}</p></div><div class="stat-card"><h3>Total Registrations</h3><p>${myEvents.reduce((sum, e) => sum + e.registered, 0)}</p></div></div>`;
        } else {
            dashboardView.innerHTML = `<h2>Welcome, ${currentUser.name}!</h2><p>Discover and register for exciting events.</p><div class="stats-grid"><div class="stat-card"><h3>Upcoming Events</h3><p>${upcomingEvents.length}</p></div></div>`;
        }
    }

    function showView(viewId) {
        contentViews.forEach(view => view.classList.remove('active'));
        const targetView = document.getElementById(`${viewId}-view`);
        if (targetView) targetView.classList.add('active');
        sidebarNav.querySelectorAll('a').forEach(link => link.classList.remove('active'));
        const activeLink = sidebarNav.querySelector(`a[data-view="${viewId}"]`);
        if (activeLink) activeLink.classList.add('active');
        pageTitle.textContent = activeLink ? activeLink.textContent.replace(/^\s*\w+\s/, '') : 'Dashboard';

        // Specific view population
        if (viewId === 'browse-events') {
            const publishedEvents = mockEvents.filter(e => e.status === 'published');
            renderEventList(document.getElementById('browse-events-view'), publishedEvents, 'participant');
        } else if (viewId === 'my-events') {
            const myEvents = mockEvents.filter(e => e.organizer === currentUser.name);
            renderEventList(document.getElementById('my-events-view'), myEvents, 'organizer');
        }
    }
    
    function renderEventList(container, events, context) {
        if (!container) return;
        container.innerHTML = '';
        if (events.length === 0) {
            container.innerHTML = `<p>No events found.</p>`;
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'events-grid';

        events.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            
            let actionButton = '';
            if (context === 'admin') {
                actionButton = `<button class="btn btn-primary" style="margin-top: 1rem; width: 100%;" onclick="app.handleEventAction(${event.id}, '${event.status}')">${event.status === 'draft' ? 'Approve' : 'Manage'}</button>`;
            } else if (context === 'organizer') {
                actionButton = `<button class="btn btn-secondary" style="margin-top: 1rem; width: 100%;" onclick="app.handleEventAction(${event.id}, '${event.status}')">${event.status === 'draft' ? 'Edit' : 'View Details'}</button>`;
            } else if (context === 'participant') {
                actionButton = `<button class="btn btn-primary" style="margin-top: 1rem; width: 100%;" onclick="app.registerForEvent(${event.id})">Register Now</button>`;
            }

            card.innerHTML = `
                <div class="event-card-header"><h3>${event.title}</h3></div>
                <div class="event-card-body">
                    <p>${event.description}</p>
                    <div class="event-meta">
                        <span><i class="fas fa-calendar"></i> ${new Date(event.date).toLocaleString()}</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${event.venue}</span>
                        <span><i class="fas fa-users"></i> ${event.registered} / ${event.capacity} Registered</span>
                    </div>
                    ${actionButton}
                </div>
            `;
            grid.appendChild(card);
        });
        container.appendChild(grid);
    }

    // --- EVENT HANDLERS ---
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            loginError.style.display = 'none';
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const foundUser = mockUsers.find(user => user.username === username);

            if (foundUser && foundUser.password === password) {
                currentUser = { id: foundUser.username, name: foundUser.name, role: foundUser.role };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                showDashboard();
            } else {
                loginError.textContent = 'Invalid username or password.';
                loginError.style.display = 'block';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            currentUser = null;
            showLogin();
        });
    }
    
    if (sidebarNav) {
        sidebarNav.addEventListener('click', (e) => {
            if (e.target.tagName === 'A' && e.target.dataset.view) {
                e.preventDefault();
                showView(e.target.dataset.view);
            }
        });
    }

    // --- CREATE EVENT FORM HANDLER ---
    if (createEventForm) {
        createEventForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newEvent = {
                id: mockEvents.length > 0 ? Math.max(...mockEvents.map(e => e.id)) + 1 : 1,
                title: document.getElementById('eventTitle').value,
                date: document.getElementById('eventDate').value,
                venue: document.getElementById('eventVenue').value,
                description: document.getElementById('eventDescription').value,
                capacity: parseInt(document.getElementById('eventCapacity').value),
                registered: 0,
                status: 'draft', // New events need approval
                organizer: currentUser.name
            };
            mockEvents.push(newEvent);
            alert(`Event "${newEvent.title}" created successfully! It is now pending approval.`);
            createEventForm.reset();
            showView('my-events'); // Redirect to "My Events" to see the new draft
        });
    }

    // --- GLOBAL FUNCTION FOR BUTTON CLICKS ---
    window.app = {
        handleEventAction: (eventId, currentStatus) => {
            const event = mockEvents.find(e => e.id === eventId);
            if (event) {
                if (currentStatus === 'draft' && currentUser.role === 'admin') {
                    event.status = 'published';
                    alert(`Event "${event.title}" has been approved and published!`);
                    populateDashboardView();
                    showView('dashboard'); // Refresh admin view
                } else {
                    alert(`Action for event "${event.title}" would be handled here.`);
                }
            }
        },
        registerForEvent: (eventId) => {
            const event = mockEvents.find(e => e.id === eventId);
            if(event) {
                alert(`You have successfully registered for "${event.title}"!`);
                event.registered++;
            }
        }
    };

    // --- INITIALIZATION ---
    if (currentUser) {
        showDashboard();
    } else {
        showLogin();
    }
});