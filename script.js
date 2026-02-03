// Variables globales
let currentProfession = null;
let currentUser = null;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    setupProfessionCards();
    setupRegisterForm();
    setupLoginForm();
    setupBookingForm();
    setupAddServiceForm();
    loadUserData();
    checkUserLogin();
    displayRegisteredProfessionals();
});

// ============= PROFESIONES =============
function setupProfessionCards() {
    const cards = document.querySelectorAll('.profession-card');
    cards.forEach(card => {
        card.addEventListener('click', function() {
            currentProfession = this.dataset.profession;
            goToRegister();
        });
    });
}

function goToRegister() {
    const profession = professions[currentProfession];
    document.getElementById('professionName').textContent = profession.name;
    
    showPage('registerPage');
    document.getElementById('registerForm').reset();
}

function goBack() {
    currentProfession = null;
    showPage('professionPage');
    displayRegisteredProfessionals();
}

// ============= REGISTRO =============
function setupRegisterForm() {
    const form = document.getElementById('registerForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (password !== confirmPassword) {
            alert('Las contraseñas no coinciden');
            return;
        }
        
        const userData = {
            id: Date.now(),
            profession: currentProfession,
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            businessName: document.getElementById('businessName').value,
            address: document.getElementById('address').value,
            password: password,
            services: professions[currentProfession].defaultServices,
            schedule: JSON.parse(JSON.stringify(defaultSchedule)),
            appointments: []
        };
        
        localStorage.setItem(`user_${userData.id}`, JSON.stringify(userData));
        localStorage.setItem('currentUserId', userData.id);
        currentUser = userData;
        
        // Enviar datos a Google Sheets
        sendToGoogleSheets(userData);
        
        alert('¡Registro exitoso! Accediendo a tu dashboard privado...');
        goToDashboard();
    });
}

// Función para enviar datos a Google Sheets
function sendToGoogleSheets(userData) {
    const googleScriptURL = 'https://script.google.com/a/macros/alumnos.utzac.edu.mx/s/AKfycbzT8vpsciQOnP68onDlswJ9_eUkSPlGdzi22Qw4-hK-ojR_Uk0G1eKNe0GxY4q37Ca0/exec';
    
    const dataToSend = {
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        businessName: userData.businessName,
        profession: professions[userData.profession].name,
        address: userData.address
    };
    
    fetch(googleScriptURL, {
        method: 'POST',
        body: JSON.stringify(dataToSend)
    })
    .then(response => {
        console.log('Registro guardado en Google Sheets');
    })
    .catch(error => {
        console.error('Error al guardar en Google Sheets:', error);
    });
}

// ============= LOGIN =============
function setupLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Buscar usuario por email
        let foundUser = null;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('user_')) {
                const userData = JSON.parse(localStorage.getItem(key));
                if (userData.email === email && userData.password === password) {
                    foundUser = userData;
                    break;
                }
            }
        }
        
        if (foundUser) {
            currentUser = foundUser;
            localStorage.setItem('currentUserId', foundUser.id);
            alert(`¡Bienvenido ${foundUser.fullName}!`);
            form.reset();
            goToDashboard();
        } else {
            alert('Email o contraseña incorrectos');
        }
    });
}

function setupLanding() {
    if (!currentUser) return;
    
    const profession = professions[currentUser.profession];
    const primaryColor = profession.primaryColor;
    const secondaryColor = profession.secondaryColor;
    
    // Actualizar navbar
    document.getElementById('businessNameNav').textContent = currentUser.businessName;
    
    // Actualizar hero
    document.getElementById('landingHero').style.background = 
        `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`;
    document.getElementById('professionTitle').textContent = `${profession.name} - ${currentUser.businessName}`;
    document.getElementById('businessNameLanding').textContent = currentUser.address;
    document.getElementById('phoneDisplay').textContent = `📞 ${currentUser.phone}`;
    document.getElementById('professionImage').textContent = profession.icon;
    document.getElementById('professionImage').style.fontSize = '120px';
    
    // Cambiar color de botones
    document.querySelectorAll('.btn-primary').forEach(btn => {
        btn.style.background = `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`;
    });
    
    // Mostrar otros profesionales de la misma profesión
    displayOtherProfessionals();
    
    // Mostrar servicios
    const servicesList = document.getElementById('servicesList');
    servicesList.innerHTML = '';
    currentUser.services.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `
            <h4>${service.name}</h4>
            <div class="price">$${service.price.toFixed(2)}</div>
            <div class="duration">⏱️ ${service.duration} minutos</div>
        `;
        servicesList.appendChild(card);
    });
    
    // Mostrar horarios
    displaySchedule();
    
    // Cargar servicios en el select del formulario
    const serviceSelect = document.getElementById('service');
    serviceSelect.innerHTML = '<option value="">Selecciona un servicio</option>';
    currentUser.services.forEach(service => {
        const option = document.createElement('option');
        option.value = service.name;
        option.textContent = `${service.name} - $${service.price}`;
        serviceSelect.appendChild(option);
    });
}

function displaySchedule() {
    const scheduleDisplay = document.getElementById('scheduleDisplay');
    scheduleDisplay.innerHTML = '';
    
    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    dayKeys.forEach((key, index) => {
        const schedule = currentUser.schedule[key];
        const dayDiv = document.createElement('div');
        dayDiv.className = `schedule-day ${!schedule.working ? 'closed' : ''}`;
        dayDiv.innerHTML = `
            <h4>${days[index]}</h4>
            <p>${schedule.working ? `${schedule.start} - ${schedule.end}` : 'Cerrado'}</p>
        `;
        scheduleDisplay.appendChild(dayDiv);
    });
}

// ============= FORMULARIO DE CITA =============
function setupBookingForm() {
    const form = document.getElementById('bookingForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const appointment = {
            id: Date.now(),
            clientName: document.getElementById('clientName').value,
            clientEmail: document.getElementById('clientEmail').value,
            clientPhone: document.getElementById('clientPhone').value,
            service: document.getElementById('service').value,
            date: document.getElementById('appointmentDate').value,
            time: document.getElementById('appointmentTime').value,
            notes: document.getElementById('notes').value,
            status: 'Pendiente'
        };
        
        currentUser.appointments.push(appointment);
        updateUserData(currentUser);
        
        alert('¡Cita agendada exitosamente! Te contactaremos pronto.');
        form.reset();
    });
}

// ============= DASHBOARD =============
function goToDashboard() {
    showPage('dashboardPage');
    loadDashboard();
}

function goToLanding() {
    showPage('landingPage');
}

function loadDashboard() {
    if (!currentUser) return;
    
    // Perfil
    const profession = professions[currentUser.profession];
    document.getElementById('professionEmoji').textContent = profession.icon;
    document.getElementById('displayFullName').textContent = currentUser.fullName;
    document.getElementById('displayEmail').textContent = currentUser.email;
    document.getElementById('displayPhone').textContent = currentUser.phone;
    document.getElementById('displayBusinessName').textContent = currentUser.businessName;
    document.getElementById('displayAddress').textContent = currentUser.address;
    document.getElementById('displayProfession').textContent = profession.name;
    
    // Servicios
    displayServices();
    
    // Horarios
    setupScheduleForm();
    
    // Citas
    displayAppointments();
}

function displayServices() {
    const servicesList = document.getElementById('servicesList');
    servicesList.innerHTML = '';
    
    currentUser.services.forEach((service, index) => {
        const item = document.createElement('div');
        item.className = 'service-item';
        item.innerHTML = `
            <div class="service-item-info">
                <h4>${service.name}</h4>
                <p>Precio: $${service.price.toFixed(2)} | Duración: ${service.duration} min</p>
            </div>
            <button class="delete-btn" onclick="deleteService(${index})">Eliminar</button>
        `;
        servicesList.appendChild(item);
    });
}

function deleteService(index) {
    currentUser.services.splice(index, 1);
    updateUserData(currentUser);
    displayServices();
    setupLanding();
}

function setupAddServiceForm() {
    const form = document.getElementById('addServiceForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const service = {
            name: document.getElementById('serviceName').value,
            price: parseFloat(document.getElementById('servicePrice').value),
            duration: parseInt(document.getElementById('serviceDuration').value)
        };
        
        currentUser.services.push(service);
        updateUserData(currentUser);
        
        displayServices();
        setupLanding();
        form.reset();
        alert('Servicio agregado exitosamente');
    });
}

function setupScheduleForm() {
    const form = document.getElementById('scheduleForm');
    form.innerHTML = '';
    
    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    dayKeys.forEach((key, index) => {
        const schedule = currentUser.schedule[key];
        const dayDiv = document.createElement('div');
        dayDiv.className = 'schedule-day-form';
        dayDiv.innerHTML = `
            <div class="schedule-header">
                <h4>${days[index]}</h4>
                <label class="checkbox-custom">
                    <input type="checkbox" data-day="${key}" ${schedule.working ? 'checked' : ''} onchange="toggleWorkingDay(this)">
                    <span class="checkmark"></span>
                    <span>Trabajar</span>
                </label>
            </div>
            <div class="time-inputs" style="${schedule.working ? '' : 'display:none'}">
                <div class="time-row">
                    <div class="time-group">
                        <label>Hora de Inicio</label>
                        <input type="time" class="start-time" data-day="${key}" value="${schedule.start}">
                    </div>
                    <div class="time-group">
                        <label>Hora de Cierre</label>
                        <input type="time" class="end-time" data-day="${key}" value="${schedule.end}">
                    </div>
                </div>
                <div class="break-group">
                    <label>Tiempo entre citas (minutos)</label>
                    <input type="number" class="break-time" data-day="${key}" value="${schedule.breakTime || 5}" min="0" max="60" step="5">
                </div>
            </div>
        `;
        form.appendChild(dayDiv);
    });
}

function toggleWorkingDay(checkbox) {
    const day = checkbox.dataset.day;
    const timeInputs = checkbox.closest('.schedule-day-form').querySelector('.time-inputs');
    timeInputs.style.display = checkbox.checked ? 'block' : 'none';
}

function saveSchedule() {
    const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    dayKeys.forEach(key => {
        const checkbox = document.querySelector(`input[type="checkbox"][data-day="${key}"]`);
        const startTime = document.querySelector(`.start-time[data-day="${key}"]`);
        const endTime = document.querySelector(`.end-time[data-day="${key}"]`);
        const breakTime = document.querySelector(`.break-time[data-day="${key}"]`);
        
        currentUser.schedule[key].working = checkbox.checked;
        currentUser.schedule[key].start = startTime.value;
        currentUser.schedule[key].end = endTime.value;
        currentUser.schedule[key].breakTime = breakTime ? parseInt(breakTime.value) : 5;
    });
    
    updateUserData(currentUser);
    alert('Horarios guardados exitosamente');
    setupLanding();
}

function displayAppointments() {
    const appointmentsList = document.getElementById('appointmentsList');
    appointmentsList.innerHTML = '';
    
    // Actualizar estadísticas
    document.getElementById('totalAppointments').textContent = currentUser.appointments.length;
    document.getElementById('pendingAppointments').textContent = currentUser.appointments.filter(a => a.status === 'Pendiente').length;
    document.getElementById('confirmedAppointments').textContent = currentUser.appointments.filter(a => a.status === 'Confirmada').length;
    document.getElementById('completedAppointments').textContent = currentUser.appointments.filter(a => a.status === 'Completada').length;
    
    if (currentUser.appointments.length === 0) {
        appointmentsList.innerHTML = `
            <div class="empty-state">
                <p style="font-size: 50px;">📅</p>
                <p style="color: #999; font-weight: 500;">No hay citas agendadas aún</p>
            </div>
        `;
        return;
    }
    
    // Agrupar citas por fecha
    const appointmentsByDate = {};
    currentUser.appointments.forEach(appointment => {
        if (!appointmentsByDate[appointment.date]) {
            appointmentsByDate[appointment.date] = [];
        }
        appointmentsByDate[appointment.date].push(appointment);
    });
    
    // Ordenar fechas
    const sortedDates = Object.keys(appointmentsByDate).sort();
    
    sortedDates.forEach(date => {
        const dateHeader = document.createElement('h3');
        dateHeader.className = 'appointment-date-header';
        dateHeader.textContent = new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        appointmentsList.appendChild(dateHeader);
        
        appointmentsByDate[date].forEach((appointment, index) => {
            const item = document.createElement('div');
            item.className = 'appointment-item';
            const statusClass = appointment.status.toLowerCase().replace(' ', '-');
            item.innerHTML = `
                <div class="appointment-time">
                    <div class="time-badge">${appointment.time}</div>
                </div>
                <div class="appointment-details">
                    <h4>${appointment.clientName}</h4>
                    <p class="service-badge">📌 ${appointment.service}</p>
                    <p class="contact-info">📱 ${appointment.clientPhone}</p>
                    <p class="contact-info">📧 ${appointment.clientEmail}</p>
                    <div class="appointment-footer">
                        <span class="status-badge status-${statusClass}">${appointment.status}</span>
                        ${appointment.notes ? `<span class="notes-indicator">📝 Tiene notas</span>` : ''}
                    </div>
                </div>
                <div class="appointment-actions">
                    <button class="action-btn edit" onclick="editAppointmentStatus(${appointment.id})" title="Cambiar estado">✏️</button>
                    <button class="action-btn delete" onclick="deleteAppointment(${appointment.id})" title="Eliminar">🗑️</button>
                </div>
            `;
            appointmentsList.appendChild(item);
        });
    });
}

// ============= NAVEGACIÓN PÁGINAS =============
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.classList.add('active');
}

// ============= DATOS USUARIO =============
function updateUserData(user) {
    localStorage.setItem(`user_${user.id}`, JSON.stringify(user));
}

function loadUserData() {
    const userId = localStorage.getItem('currentUserId');
    if (userId) {
        const userData = localStorage.getItem(`user_${userId}`);
        if (userData) {
            currentUser = JSON.parse(userData);
        }
    }
}

function checkUserLogin() {
    // Para desarrollo: comentar esto para empezar desde selección de profesión
    // En producción, aquí irían verificaciones de login
}

function logout() {
    if (confirm('¿Estás seguro de que quieres salir?')) {
        currentUser = null;
        localStorage.removeItem('currentUserId');
        showPage('professionPage');
    }
}

function editAppointmentStatus(appointmentId) {
    const appointment = currentUser.appointments.find(a => a.id === appointmentId);
    if (!appointment) return;
    
    const statuses = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];
    const currentIndex = statuses.indexOf(appointment.status);
    const newIndex = (currentIndex + 1) % statuses.length;
    
    appointment.status = statuses[newIndex];
    updateUserData(currentUser);
    displayAppointments();
}

function deleteAppointment(appointmentId) {
    if (confirm('¿Estás seguro de que quieres eliminar esta cita?')) {
        const index = currentUser.appointments.findIndex(a => a.id === appointmentId);
        if (index > -1) {
            currentUser.appointments.splice(index, 1);
            updateUserData(currentUser);
            displayAppointments();
        }
    }
}

// ============= MOSTRAR OTROS PROFESIONALES =============
function displayOtherProfessionals() {
    const container = document.getElementById('otherProfessionalsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Obtener todos los profesionales registrados de la misma profesión
    const otherProfessionals = getProfessionalsByType(currentUser.profession)
        .filter(prof => prof.id !== currentUser.id); // Excluir al usuario actual
    
    if (otherProfessionals.length === 0) {
        container.innerHTML = '<p class="no-professionals">¡Sé el primero en registrarte en tu profesión!</p>';
        return;
    }
    
    otherProfessionals.forEach(prof => {
        const card = document.createElement('div');
        card.className = 'professional-card';
        card.innerHTML = `
            <div class="professional-header">
                <div class="professional-icon">${professions[prof.profession].icon}</div>
                <div class="professional-info">
                    <h4>${prof.businessName}</h4>
                    <p>${prof.fullName}</p>
                </div>
            </div>
            <div class="professional-details">
                <div class="detail-item">
                    <span class="detail-icon">📍</span>
                    <span>${prof.address}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">📞</span>
                    <span>${prof.phone}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">💼</span>
                    <span>${prof.services.length} servicios</span>
                </div>
            </div>
            <button class="btn btn-outline" onclick="viewProfessional(${prof.id})">
                Ver Perfil
            </button>
        `;
        container.appendChild(card);
    });
}

function getProfessionalsByType(professionType) {
    const professionals = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('user_')) {
            const userData = JSON.parse(localStorage.getItem(key));
            if (userData.profession === professionType) {
                professionals.push(userData);
            }
        }
    }
    return professionals;
}

function viewProfessional(profId) {
    // Aquí podríamos abrir una vista del perfil del profesional
    // Por ahora, solo mostrar una alerta
    const prof = JSON.parse(localStorage.getItem(`user_${profId}`));
    alert(`Perfil de ${prof.businessName}\n${prof.fullName}\n📞 ${prof.phone}\n📍 ${prof.address}`);
}

// ============= MOSTRAR PROFESIONALES REGISTRADOS EN PÁGINA PRINCIPAL =============
function displayRegisteredProfessionals() {
    const container = document.getElementById('registeredProfessionalsContainer');
    if (!container) return;
    
    const professionsList = Object.keys(professions);
    let html = '';
    
    professionsList.forEach(profType => {
        const prof = professions[profType];
        const registeredProfs = getProfessionalsByType(profType);
        
        if (registeredProfs.length > 0) {
            html += `
                <div class="profession-group">
                    <h3 style="text-align: center; margin-bottom: 20px; font-size: 20px; color: var(--dark);">
                        ${prof.icon} ${prof.name}
                    </h3>
                    <div class="professionals-grid">
            `;
            
            registeredProfs.forEach(professional => {
                html += `
                    <div class="professional-card-main">
                        <div class="professional-header">
                            <div class="professional-icon">${prof.icon}</div>
                            <div class="professional-info">
                                <h4>${professional.businessName}</h4>
                                <p>${professional.fullName}</p>
                            </div>
                        </div>
                        <div class="professional-details">
                            <div class="detail-item">
                                <span class="detail-icon">📍</span>
                                <span>${professional.address}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-icon">📞</span>
                                <span>${professional.phone}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-icon">💼</span>
                                <span>${professional.services.length} servicios</span>
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px; margin-top: 15px;">
                            <button class="btn btn-primary" style="flex: 1;" onclick="viewProfessionalLanding(${professional.id})">
                                Ver Perfil
                            </button>
                            <button class="btn" style="flex: 0; background: #e74c3c; color: white; padding: 10px 15px;" onclick="deleteProfessional(${professional.id}, '${professional.businessName}')">
                                ❌ Eliminar
                            </button>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        }
    });
    
    if (html === '') {
        container.innerHTML = '<p style="text-align: center; color: #6b7280; grid-column: 1/-1; padding: 40px;">Aún no hay profesionales registrados. ¡Sé el primero!</p>';
    } else {
        container.innerHTML = html;
    }
}

function viewProfessionalLanding(profId) {
    // Aquí se abre la landing page del profesional
    const prof = JSON.parse(localStorage.getItem(`user_${profId}`));
    // Mostrar landing page del profesional
    alert(`Abriendo landing page de ${prof.businessName}...\n(En una versión real, aquí se abriría su página pública)`);
}

function deleteProfessional(profId, profName) {
    if (confirm(`¿Estás seguro de que deseas eliminar a ${profName}? Esta acción no se puede deshacer.`)) {
        localStorage.removeItem(`user_${profId}`);
        displayRegisteredProfessionals();
        alert(`${profName} ha sido eliminado correctamente.`);
    }
}

console.log('SmartCitas - Sistema completo cargado ✓');
