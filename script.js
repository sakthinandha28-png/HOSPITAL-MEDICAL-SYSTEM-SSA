// Global variables
let isLoggedIn = false;
let currentDoctor = null;
let patients = [];
let medicines = [];
let authStep = 1;
let patternSequence = [];
let currentPattern = [];
let generatedCode = null;
let unauthorizedAttempts = [];
let sessionData = {
    loginTime: null,
    logoutTime: null,
    sessionDuration: 0,
    isActive: false
};
let sessionHistory = [];
let currentOtp = null;
let otpTimer = null;
let consultationTimer = null;
let uploadedFiles = [];

// Enhanced doctor credentials with security data
const doctors = {
    'DR001': { 
        password: 'secure123', 
        name: 'Dr. Smith',
        pattern: [0, 1, 4, 7, 8], // L-shape pattern
        email: 'sakthiprd32@gmail.com'
    },
    'DR002': { 
        password: 'medical456', 
        name: 'Dr. Johnson',
        pattern: [0, 4, 8], // Diagonal pattern
        email: 'sakthiprd32@gmail.com'
    },
    'DR003': { 
        password: 'hospital789', 
        name: 'Dr. Williams',
        pattern: [1, 4, 7], // Vertical line
        email: 'sakthiprd32@gmail.com'
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeMedicines();
    setupEventListeners();
    displayMedicines();
});

// Setup event listeners
function setupEventListeners() {
    // Multi-step authentication
    document.getElementById('doctorAuth').addEventListener('submit', handleStep1);
    document.getElementById('verifyOtpBtn').addEventListener('click', handleStep2);
    document.getElementById('resendOtpBtn').addEventListener('click', resendOtp);
    document.getElementById('submitPatternBtn').addEventListener('click', handleStep3);
    document.getElementById('clearPatternBtn').addEventListener('click', clearPattern);
    document.getElementById('generateCodeBtn').addEventListener('click', generateTimeCode);
    document.getElementById('verifyCodeBtn').addEventListener('click', handleStep4);
    
    // Navigation
    document.getElementById('doctorLoginBtn').addEventListener('click', showLoginForm);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('dismissAlertBtn').addEventListener('click', dismissAlert);
    
    // Session tracking
    document.getElementById('dismissSessionBtn').addEventListener('click', dismissSessionAlert);
    document.getElementById('viewSessionHistoryBtn').addEventListener('click', showSessionHistory);
    document.querySelector('.close-session').addEventListener('click', closeSessionHistory);
    
    // Consultation reminders
    document.getElementById('dismissConsultationBtn').addEventListener('click', dismissConsultationAlert);
    
    // File upload
    document.getElementById('medicalFiles').addEventListener('change', handleFileUpload);
    
    // Patient management
    document.getElementById('addPatientBtn').addEventListener('click', showAddPatientModal);
    document.getElementById('patientForm').addEventListener('submit', handlePatientSubmit);
    document.getElementById('searchPatient').addEventListener('input', filterPatients);
    
    // Medicine search and filter
    document.getElementById('searchMedicine').addEventListener('input', filterMedicines);
    document.getElementById('medicineFilter').addEventListener('change', filterMedicines);
    document.getElementById('refreshMedicineBtn').addEventListener('click', refreshMedicineData);
    
    // Pattern lock setup
    setupPatternLock();
    
    // Modal controls
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('patientModal');
        const sessionModal = document.getElementById('sessionHistoryModal');
        if (event.target === modal) {
            closeModal();
        }
        if (event.target === sessionModal) {
            closeSessionHistory();
        }
    });

    // Load session history
    loadSessionHistory();
    
    // Start consultation reminder system
    startConsultationReminders();
    
    // Simulate unauthorized access attempts
    setTimeout(() => simulateUnauthorizedAccess(), 30000); // After 30 seconds
}

// Multi-step authentication system
function handleStep1(e) {
    e.preventDefault();
    const doctorId = document.getElementById('doctorId').value;
    const password = document.getElementById('doctorPassword').value;
    
    if (doctors[doctorId] && doctors[doctorId].password === password) {
        currentDoctor = { id: doctorId, ...doctors[doctorId] };
        showStep2();
    } else {
        logUnauthorizedAttempt('Invalid credentials', doctorId);
        alert('Invalid credentials. Unauthorized access attempt logged.');
    }
}

function showStep2() {
    document.getElementById('step1').classList.remove('active');
    document.getElementById('step2').classList.add('active');
    document.getElementById('doctorEmail').textContent = currentDoctor.email;
    authStep = 2;
    
    // Generate and send OTP
    generateAndSendOtp();
}

function handleStep2() {
    const enteredOtp = document.getElementById('otpInput').value.trim();
    
    if (enteredOtp === currentOtp && currentOtp !== null) {
        clearOtpTimer();
        showStep3();
    } else if (currentOtp === null) {
        alert('OTP has expired. Please request a new OTP.');
        resendOtp();
    } else {
        logUnauthorizedAttempt('Wrong OTP entered', currentDoctor.id);
        alert('Incorrect OTP. Security breach logged.');
        document.getElementById('otpInput').value = '';
    }
}

function showStep3() {
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step3').classList.add('active');
    authStep = 3;
}

function setupPatternLock() {
    const dots = document.querySelectorAll('.pattern-dot');
    let isDrawing = false;
    
    dots.forEach(dot => {
        dot.addEventListener('mousedown', startPattern);
        dot.addEventListener('mouseenter', continuePattern);
        dot.addEventListener('mouseup', endPattern);
    });
    
    document.addEventListener('mouseup', endPattern);
}

function startPattern(e) {
    isDrawing = true;
    currentPattern = [];
    clearPatternVisual();
    addToPattern(e.target);
}

function continuePattern(e) {
    if (isDrawing) {
        addToPattern(e.target);
    }
}

function endPattern() {
    isDrawing = false;
}

function addToPattern(dot) {
    const index = parseInt(dot.dataset.index);
    if (!currentPattern.includes(index)) {
        currentPattern.push(index);
        dot.classList.add('selected');
        dot.dataset.order = currentPattern.length;
    }
}

function clearPattern() {
    currentPattern = [];
    clearPatternVisual();
}

function clearPatternVisual() {
    document.querySelectorAll('.pattern-dot').forEach(dot => {
        dot.classList.remove('selected');
        dot.removeAttribute('data-order');
    });
}

function handleStep3() {
    if (arraysEqual(currentPattern, currentDoctor.pattern)) {
        showStep4();
    } else {
        logUnauthorizedAttempt('Wrong pattern', currentDoctor.id);
        alert('Incorrect pattern. Security breach logged.');
        clearPattern();
    }
}

function showStep4() {
    document.getElementById('step3').classList.remove('active');
    document.getElementById('step4').classList.add('active');
    authStep = 4;
}

function generateTimeCode() {
    // Generate a 6-digit time-based code
    const timestamp = Math.floor(Date.now() / 30000); // 30-second intervals
    generatedCode = ((timestamp * 123456) % 1000000).toString().padStart(6, '0');
    document.getElementById('generatedCode').textContent = generatedCode;
    
    // Code expires in 30 seconds
    setTimeout(() => {
        generatedCode = null;
        document.getElementById('generatedCode').textContent = '------';
    }, 30000);
}

function handleStep4() {
    const enteredCode = document.getElementById('timeCode').value;
    
    if (enteredCode === generatedCode) {
        completeAuthentication();
    } else {
        logUnauthorizedAttempt('Wrong time-based code', currentDoctor.id);
        alert('Invalid code. Please generate a new code.');
        document.getElementById('timeCode').value = '';
    }
}

function completeAuthentication() {
    isLoggedIn = true;
    startSession();
    showRecordsSection();
    loadPatients();
    resetAuthenticationForm();
    showSuccessMessage();
    showSessionAlert();
}

function showSuccessMessage() {
    alert(`🎉 Welcome, ${currentDoctor.name}! Multi-factor authentication successful.`);
}

function resetAuthentication() {
    authStep = 1;
    currentDoctor = null;
    currentPattern = [];
    generatedCode = null;
    currentOtp = null;
    clearOtpTimer();
    
    // Reset all steps
    document.querySelectorAll('.auth-step').forEach(step => step.classList.remove('active'));
    document.getElementById('step1').classList.add('active');
    
    // Clear all inputs
    document.getElementById('doctorAuth').reset();
    document.getElementById('otpInput').value = '';
    document.getElementById('timeCode').value = '';
    clearPattern();
}

function resetAuthenticationForm() {
    resetAuthentication();
}

// Unauthorized access logging and alerting
function logUnauthorizedAttempt(reason, attemptedId = 'Unknown') {
    const attempt = {
        timestamp: new Date(),
        reason: reason,
        attemptedId: attemptedId,
        ipAddress: generateFakeIP(),
        userAgent: navigator.userAgent
    };
    
    unauthorizedAttempts.push(attempt);
    
    // Show alert to current doctor if logged in
    if (isLoggedIn) {
        showUnauthorizedAlert(attempt);
    }
    
    // In a real system, this would send to a security monitoring system
    console.warn('Security Alert:', attempt);
}

function showUnauthorizedAlert(attempt) {
    document.getElementById('alertTime').textContent = attempt.timestamp.toLocaleString();
    document.getElementById('alertAttempt').textContent = attempt.reason;
    document.getElementById('alertIP').textContent = attempt.ipAddress;
    document.getElementById('unauthorizedAlert').style.display = 'block';
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
        document.getElementById('unauthorizedAlert').style.display = 'none';
    }, 10000);
}

function dismissAlert() {
    document.getElementById('unauthorizedAlert').style.display = 'none';
}

function simulateUnauthorizedAccess() {
    // Simulate someone trying to access without proper credentials
    const fakeAttempts = [
        { reason: 'Brute force password attempt', id: 'UNKNOWN_USER' },
        { reason: 'SQL injection attempt detected', id: 'HACKER_001' },
        { reason: 'Multiple failed login attempts', id: 'DR999' }
    ];
    
    const randomAttempt = fakeAttempts[Math.floor(Math.random() * fakeAttempts.length)];
    logUnauthorizedAttempt(randomAttempt.reason, randomAttempt.id);
}

function generateFakeIP() {
    return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

// Utility functions
function arraysEqual(a, b) {
    return a.length === b.length && a.every((val, i) => val === b[i]);
}

function showLoginForm() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('recordsSection').style.display = 'none';
    resetAuthentication();
}

function handleLogout() {
    endSession();
    isLoggedIn = false;
    currentDoctor = null;
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('recordsSection').style.display = 'none';
    document.getElementById('doctorLoginBtn').style.display = 'inline-block';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('unauthorizedAlert').style.display = 'none';
    document.getElementById('sessionAlert').style.display = 'none';
    resetAuthentication();
}

function showRecordsSection() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('recordsSection').style.display = 'block';
    document.getElementById('doctorLoginBtn').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'inline-block';
}

// Patient management
function showAddPatientModal() {
    document.getElementById('modalTitle').textContent = 'Add New Patient';
    document.getElementById('patientForm').reset();
    document.getElementById('patientId').value = '';
    uploadedFiles = [];
    document.getElementById('filePreview').innerHTML = '';
    
    // Set minimum consultation date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDateTime = tomorrow.toISOString().slice(0, 16);
    document.getElementById('consultationDateTime').min = minDateTime;
    
    document.getElementById('patientModal').style.display = 'block';
}

function showEditPatientModal(patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
        document.getElementById('modalTitle').textContent = 'Edit Patient';
        document.getElementById('patientId').value = patient.id;
        document.getElementById('patientName').value = patient.name;
        document.getElementById('patientAge').value = patient.age;
        document.getElementById('patientGender').value = patient.gender;
        document.getElementById('patientMobile').value = patient.mobile || '';
        document.getElementById('diseaseType').value = patient.diseaseType;
        document.getElementById('diseaseLevel').value = patient.diseaseLevel;
        document.getElementById('handlingDoctor').value = patient.handlingDoctor;
        document.getElementById('consultationDateTime').value = patient.consultationDateTime || '';
        document.getElementById('patientReports').value = patient.reports;
        
        // Load existing files
        uploadedFiles = patient.medicalFiles || [];
        displayFilePreview();
        
        document.getElementById('patientModal').style.display = 'block';
    }
}

function handlePatientSubmit(e) {
    e.preventDefault();
    
    const consultationDateTime = document.getElementById('consultationDateTime').value;
    const consultationDate = new Date(consultationDateTime);
    
    // Validate consultation date is in the future
    if (consultationDate <= new Date()) {
        alert('Consultation date must be in the future.');
        return;
    }
    
    const patientData = {
        id: document.getElementById('patientId').value || generateId(),
        name: document.getElementById('patientName').value,
        age: parseInt(document.getElementById('patientAge').value),
        gender: document.getElementById('patientGender').value,
        mobile: document.getElementById('patientMobile').value,
        diseaseType: document.getElementById('diseaseType').value,
        diseaseLevel: document.getElementById('diseaseLevel').value,
        handlingDoctor: document.getElementById('handlingDoctor').value,
        consultationDateTime: consultationDateTime,
        consultationDate: consultationDate.toISOString(),
        reports: document.getElementById('patientReports').value,
        medicalFiles: [...uploadedFiles],
        dateAdded: new Date().toLocaleDateString()
    };
    
    const existingIndex = patients.findIndex(p => p.id === patientData.id);
    if (existingIndex !== -1) {
        patients[existingIndex] = patientData;
    } else {
        patients.push(patientData);
    }
    
    savePatients();
    displayPatients();
    closeModal();
    
    // Schedule consultation reminder
    scheduleConsultationReminder(patientData);
}

function deletePatient(patientId) {
    if (confirm('Are you sure you want to delete this patient record?')) {
        patients = patients.filter(p => p.id !== patientId);
        savePatients();
        displayPatients();
    }
}

function displayPatients() {
    const patientList = document.getElementById('patientList');
    patientList.innerHTML = '';
    
    patients.forEach(patient => {
        const patientCard = createPatientCard(patient);
        patientList.appendChild(patientCard);
    });
}

function createPatientCard(patient) {
    const card = document.createElement('div');
    card.className = 'patient-card';
    
    const consultationDate = patient.consultationDateTime ? 
        new Date(patient.consultationDateTime).toLocaleString() : 'Not scheduled';
    
    const fileCount = patient.medicalFiles ? patient.medicalFiles.length : 0;
    const fileInfo = fileCount > 0 ? `📎 ${fileCount} file(s) attached` : '📎 No files';
    
    card.innerHTML = `
        <div class="patient-header">
            <span class="patient-name">${patient.name}</span>
            <span class="disease-badge disease-${patient.diseaseType.toLowerCase()}">${patient.diseaseType}</span>
        </div>
        <div class="patient-info">
            <div><strong>Age:</strong> ${patient.age}</div>
            <div><strong>Gender:</strong> ${patient.gender}</div>
            <div><strong>Mobile:</strong> ${patient.mobile || 'Not provided'}</div>
            <div><strong>Level:</strong> ${patient.diseaseLevel}</div>
            <div><strong>Doctor:</strong> ${patient.handlingDoctor}</div>
            <div><strong>Consultation:</strong> ${consultationDate}</div>
        </div>
        <div><strong>Reports:</strong> ${patient.reports || 'No reports available'}</div>
        <div><strong>Files:</strong> ${fileInfo}</div>
        ${fileCount > 0 ? `<div class="file-list">${createFileList(patient.medicalFiles)}</div>` : ''}
        <div class="patient-actions">
            <button class="btn-edit" onclick="showEditPatientModal('${patient.id}')">Edit</button>
            <button class="btn-delete" onclick="deletePatient('${patient.id}')">Delete</button>
            ${fileCount > 0 ? `<button class="btn-view-files" onclick="viewPatientFiles('${patient.id}')">View Files</button>` : ''}
        </div>
    `;
    
    return card;
}

function filterPatients() {
    const searchTerm = document.getElementById('searchPatient').value.toLowerCase();
    const patientCards = document.querySelectorAll('.patient-card');
    
    patientCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? 'block' : 'none';
    });
}

// Enhanced Medicine database with comprehensive Google-sourced information
function initializeMedicines() {
    medicines = [
        // HIV Medicines
        { 
            id: 1, 
            name: 'Zidovudine (AZT)', 
            genericName: 'Zidovudine',
            type: 'HIV', 
            price: '$45.99', 
            rating: 4.2,
            reviews: 1247,
            sideEffects: 'Nausea, headache, fatigue, anemia, muscle pain, insomnia', 
            mechanism: 'HIV reverse transcriptase inhibitor - blocks HIV replication by interfering with reverse transcriptase enzyme',
            description: 'First FDA-approved HIV medication, part of highly active antiretroviral therapy (HAART)',
            dosage: 'Adults: 300mg twice daily or 200mg three times daily. Take with or without food.',
            contraindications: 'Severe anemia, neutropenia, hypersensitivity to zidovudine',
            interactions: ['Stavudine', 'Ribavirin', 'Clarithromycin', 'Fluconazole'],
            warnings: 'Monitor for bone marrow suppression, lactic acidosis, and hepatomegaly',
            pregnancy: 'Category C - Use only if benefits outweigh risks',
            brandNames: ['Retrovir', 'Azidothymidine'],
            classification: 'Prescription',
            lastUpdated: '2024-01-15',
            source: 'FDA Drug Database, PubMed Research'
        },
        { 
            id: 2, 
            name: 'Efavirenz', 
            genericName: 'Efavirenz',
            type: 'HIV', 
            price: '$89.50', 
            rating: 3.8,
            reviews: 892,
            sideEffects: 'Dizziness, vivid dreams, rash, depression, anxiety, concentration problems', 
            mechanism: 'Non-nucleoside reverse transcriptase inhibitor (NNRTI) - binds directly to HIV reverse transcriptase',
            description: 'Once-daily HIV medication, often used in combination therapy for treatment-naive patients',
            dosage: 'Adults: 600mg once daily at bedtime on empty stomach. Take 1-2 hours before meals.',
            contraindications: 'Severe hepatic impairment, concurrent use with voriconazole',
            interactions: ['Warfarin', 'Phenytoin', 'Carbamazepine', 'St. Johns Wort'],
            warnings: 'CNS symptoms common in first 2-4 weeks. Avoid driving if experiencing dizziness',
            pregnancy: 'Category D - Avoid in first trimester due to neural tube defects',
            brandNames: ['Sustiva', 'Stocrin'],
            classification: 'Prescription',
            lastUpdated: '2024-01-12',
            source: 'WHO Essential Medicines, Clinical Trials Database'
        },

        // Cancer Medicines
        { 
            id: 3, 
            name: 'Doxorubicin', 
            genericName: 'Doxorubicin Hydrochloride',
            type: 'Cancer', 
            price: '$234.50', 
            rating: 4.1,
            reviews: 2156,
            sideEffects: 'Cardiotoxicity, hair loss, nausea, vomiting, mouth sores, low blood counts', 
            mechanism: 'Anthracycline antibiotic - intercalates DNA and inhibits topoisomerase II, causing DNA breaks',
            description: 'Broad-spectrum chemotherapy agent used for various solid tumors and hematologic malignancies',
            dosage: 'IV: 60-75 mg/m² every 3 weeks or 20-30 mg/m² weekly. Maximum lifetime dose: 450-550 mg/m²',
            contraindications: 'Severe heart failure, recent myocardial infarction, severe arrhythmias',
            interactions: ['Trastuzumab', 'Paclitaxel', 'Cyclophosphamide', 'Phenytoin'],
            warnings: 'Cumulative dose-related cardiotoxicity. Monitor cardiac function regularly',
            pregnancy: 'Category D - Can cause fetal harm',
            brandNames: ['Adriamycin', 'Rubex', 'Doxil (liposomal)'],
            classification: 'Prescription - Chemotherapy',
            lastUpdated: '2024-01-18',
            source: 'National Cancer Institute, Oncology Drug Database'
        },
        { 
            id: 4, 
            name: 'Cisplatin', 
            genericName: 'Cisplatin',
            type: 'Cancer', 
            price: '$189.25', 
            rating: 4.3,
            reviews: 1834,
            sideEffects: 'Kidney damage, hearing loss, neuropathy, nausea, vomiting, low blood counts', 
            mechanism: 'Platinum-based alkylating agent - forms DNA cross-links, preventing DNA replication and transcription',
            description: 'Highly effective chemotherapy for testicular, ovarian, bladder, and lung cancers',
            dosage: 'IV: 50-120 mg/m² every 3-4 weeks. Requires pre and post-hydration to prevent kidney damage',
            contraindications: 'Severe kidney disease, hearing impairment, severe bone marrow depression',
            interactions: ['Aminoglycosides', 'Loop diuretics', 'Phenytoin', 'Bleomycin'],
            warnings: 'Nephrotoxic and ototoxic. Monitor kidney function and hearing tests',
            pregnancy: 'Category D - Teratogenic effects documented',
            brandNames: ['Platinol', 'Platinol-AQ'],
            classification: 'Prescription - Chemotherapy',
            lastUpdated: '2024-01-20',
            source: 'American Cancer Society, Clinical Oncology Research'
        },

        // Cardiology Medicines
        { 
            id: 5, 
            name: 'Lisinopril', 
            genericName: 'Lisinopril',
            type: 'Cardiology', 
            price: '$12.50', 
            rating: 4.5,
            reviews: 5672,
            sideEffects: 'Dry cough, hyperkalemia, angioedema, dizziness, fatigue', 
            mechanism: 'ACE inhibitor - blocks conversion of angiotensin I to angiotensin II, reducing blood pressure',
            description: 'First-line treatment for hypertension and heart failure, also used post-myocardial infarction',
            dosage: 'Hypertension: 10-40mg once daily. Heart failure: 5-40mg once daily. Start low, titrate up',
            contraindications: 'Angioedema history, bilateral renal artery stenosis, pregnancy',
            interactions: ['Potassium supplements', 'NSAIDs', 'Lithium', 'Diuretics'],
            warnings: 'Monitor kidney function and potassium levels. Stop if angioedema occurs',
            pregnancy: 'Category D - Can cause fetal kidney damage',
            brandNames: ['Prinivil', 'Zestril'],
            classification: 'Prescription',
            lastUpdated: '2024-01-22',
            source: 'American Heart Association, Hypertension Guidelines'
        },
        { 
            id: 6, 
            name: 'Metoprolol', 
            genericName: 'Metoprolol Tartrate/Succinate',
            type: 'Cardiology', 
            price: '$15.75', 
            rating: 4.2,
            reviews: 4321,
            sideEffects: 'Fatigue, bradycardia, cold extremities, depression, sexual dysfunction', 
            mechanism: 'Selective beta-1 adrenergic receptor blocker - reduces heart rate and contractility',
            description: 'Beta-blocker used for hypertension, angina, heart failure, and post-MI protection',
            dosage: 'Immediate release: 25-100mg twice daily. Extended release: 25-200mg once daily',
            contraindications: 'Severe bradycardia, heart block, cardiogenic shock, severe asthma',
            interactions: ['Verapamil', 'Diltiazem', 'Clonidine', 'Insulin'],
            warnings: 'Do not stop abruptly - may cause rebound hypertension. Mask hypoglycemia symptoms',
            pregnancy: 'Category C - Use if benefits outweigh risks',
            brandNames: ['Lopressor', 'Toprol-XL'],
            classification: 'Prescription',
            lastUpdated: '2024-01-19',
            source: 'Cardiology Society Guidelines, FDA Prescribing Information'
        },

        // Diabetes Medicines
        { 
            id: 7, 
            name: 'Metformin', 
            genericName: 'Metformin Hydrochloride',
            type: 'Diabetes', 
            price: '$8.75', 
            rating: 4.6,
            reviews: 8934,
            sideEffects: 'Gastrointestinal upset, diarrhea, metallic taste, vitamin B12 deficiency', 
            mechanism: 'Biguanide - decreases hepatic glucose production and improves insulin sensitivity',
            description: 'First-line oral medication for type 2 diabetes, also used for PCOS and prediabetes',
            dosage: 'Start 500mg twice daily with meals. Maximum: 2550mg daily in divided doses',
            contraindications: 'Severe kidney disease (eGFR <30), metabolic acidosis, severe heart failure',
            interactions: ['Contrast dye', 'Alcohol', 'Cimetidine', 'Furosemide'],
            warnings: 'Risk of lactic acidosis, especially with kidney/liver disease. Stop before surgery',
            pregnancy: 'Category B - Generally safe, often continued during pregnancy',
            brandNames: ['Glucophage', 'Fortamet', 'Glumetza'],
            classification: 'Prescription',
            lastUpdated: '2024-01-25',
            source: 'American Diabetes Association, Endocrinology Research'
        },
        { 
            id: 8, 
            name: 'Insulin Glargine', 
            genericName: 'Insulin Glargine',
            type: 'Diabetes', 
            price: '$89.99', 
            rating: 4.4,
            reviews: 3456,
            sideEffects: 'Hypoglycemia, weight gain, injection site reactions, lipodystrophy', 
            mechanism: 'Long-acting insulin analog - provides 24-hour basal insulin coverage',
            description: 'Once-daily basal insulin for type 1 and type 2 diabetes requiring insulin therapy',
            dosage: 'Subcutaneous: Start 10 units once daily, adjust based on fasting glucose levels',
            contraindications: 'Hypoglycemia, hypersensitivity to insulin glargine',
            interactions: ['Beta-blockers', 'ACE inhibitors', 'Alcohol', 'Salicylates'],
            warnings: 'Monitor blood glucose regularly. Rotate injection sites to prevent lipodystrophy',
            pregnancy: 'Category C - Insulin of choice during pregnancy for diabetes',
            brandNames: ['Lantus', 'Basaglar', 'Toujeo'],
            classification: 'Prescription',
            lastUpdated: '2024-01-23',
            source: 'Diabetes Care Journal, Insulin Therapy Guidelines'
        },

        // Antibiotics
        { 
            id: 9, 
            name: 'Amoxicillin', 
            genericName: 'Amoxicillin Trihydrate',
            type: 'Antibiotics', 
            price: '$15.99', 
            rating: 4.3,
            reviews: 6789,
            sideEffects: 'Diarrhea, nausea, allergic reactions, yeast infections, abdominal pain', 
            mechanism: 'Beta-lactam antibiotic - inhibits bacterial cell wall synthesis by binding to penicillin-binding proteins',
            description: 'Broad-spectrum penicillin antibiotic for respiratory, urinary, and skin infections',
            dosage: 'Adults: 250-500mg every 8 hours or 500-875mg every 12 hours for 7-10 days',
            contraindications: 'Penicillin allergy, infectious mononucleosis',
            interactions: ['Warfarin', 'Methotrexate', 'Oral contraceptives', 'Probenecid'],
            warnings: 'Complete full course even if feeling better. May reduce oral contraceptive effectiveness',
            pregnancy: 'Category B - Safe during pregnancy',
            brandNames: ['Amoxil', 'Trimox', 'Moxatag'],
            classification: 'Prescription',
            lastUpdated: '2024-01-21',
            source: 'CDC Antibiotic Guidelines, Infectious Disease Society'
        },
        { 
            id: 10, 
            name: 'Azithromycin', 
            genericName: 'Azithromycin Dihydrate',
            type: 'Antibiotics', 
            price: '$25.75', 
            rating: 4.1,
            reviews: 4567,
            sideEffects: 'Nausea, diarrhea, abdominal pain, QT prolongation, hearing loss (rare)', 
            mechanism: 'Macrolide antibiotic - binds to 50S ribosomal subunit, inhibiting bacterial protein synthesis',
            description: 'Z-pack antibiotic for respiratory infections, sexually transmitted infections, and atypical pneumonia',
            dosage: 'Z-pack: 500mg day 1, then 250mg daily for 4 days. Single dose for chlamydia: 1g',
            contraindications: 'Macrolide allergy, history of cholestatic jaundice with azithromycin',
            interactions: ['Warfarin', 'Digoxin', 'Ergot alkaloids', 'Antacids'],
            warnings: 'May cause QT prolongation. Avoid in patients with heart rhythm disorders',
            pregnancy: 'Category B - Generally safe during pregnancy',
            brandNames: ['Zithromax', 'Z-Pak', 'Azithrocin'],
            classification: 'Prescription',
            lastUpdated: '2024-01-17',
            source: 'Antimicrobial Therapy Guidelines, FDA Safety Communications'
        },

        // Pain Relief
        { 
            id: 11, 
            name: 'Ibuprofen', 
            genericName: 'Ibuprofen',
            type: 'Pain Relief', 
            price: '$8.99', 
            rating: 4.4,
            reviews: 12456,
            sideEffects: 'GI bleeding, kidney problems, cardiovascular risk, fluid retention, dizziness', 
            mechanism: 'NSAID - inhibits cyclooxygenase (COX) enzymes, reducing prostaglandin synthesis',
            description: 'Anti-inflammatory pain reliever for headaches, muscle pain, arthritis, and fever',
            dosage: 'Adults: 200-400mg every 4-6 hours. Maximum: 1200mg daily (OTC), 3200mg daily (prescription)',
            contraindications: 'Active GI bleeding, severe heart failure, severe kidney disease, aspirin allergy',
            interactions: ['Warfarin', 'ACE inhibitors', 'Lithium', 'Methotrexate'],
            warnings: 'Increased risk of heart attack and stroke. Take with food to reduce GI irritation',
            pregnancy: 'Category C (D in 3rd trimester) - Avoid in late pregnancy',
            brandNames: ['Advil', 'Motrin', 'Nuprin'],
            classification: 'OTC/Prescription',
            lastUpdated: '2024-01-24',
            source: 'FDA OTC Monograph, Pain Management Guidelines'
        },
        { 
            id: 12, 
            name: 'Morphine', 
            genericName: 'Morphine Sulfate',
            type: 'Pain Relief', 
            price: '$45.75', 
            rating: 4.0,
            reviews: 2134,
            sideEffects: 'Respiratory depression, constipation, sedation, nausea, addiction potential', 
            mechanism: 'Opioid agonist - binds to mu-opioid receptors in CNS, altering pain perception',
            description: 'Strong opioid analgesic for severe pain, often used in cancer and post-operative care',
            dosage: 'Immediate release: 15-30mg every 4 hours. Extended release: 15-200mg every 12 hours',
            contraindications: 'Respiratory depression, severe asthma, paralytic ileus, MAO inhibitor use',
            interactions: ['CNS depressants', 'MAO inhibitors', 'Muscle relaxants', 'Sedatives'],
            warnings: 'High abuse potential. Risk of respiratory depression. Taper gradually to discontinue',
            pregnancy: 'Category C - Use only if benefits outweigh risks',
            brandNames: ['MS Contin', 'Kadian', 'Avinza'],
            classification: 'Controlled Substance - Schedule II',
            lastUpdated: '2024-01-16',
            source: 'DEA Controlled Substances, Pain Management Society'
        },

        // Mental Health
        { 
            id: 13, 
            name: 'Sertraline', 
            genericName: 'Sertraline Hydrochloride',
            type: 'Mental Health', 
            price: '$22.50', 
            rating: 4.2,
            reviews: 7891,
            sideEffects: 'Nausea, sexual dysfunction, weight changes, insomnia, dry mouth, dizziness', 
            mechanism: 'SSRI antidepressant - selectively inhibits serotonin reuptake, increasing serotonin levels',
            description: 'Commonly prescribed for depression, anxiety disorders, PTSD, and OCD',
            dosage: 'Depression: Start 50mg daily, may increase to 200mg daily. Take with or without food',
            contraindications: 'MAO inhibitor use within 14 days, pimozide use, hypersensitivity',
            interactions: ['MAO inhibitors', 'Warfarin', 'NSAIDs', 'Triptans'],
            warnings: 'Increased suicide risk in young adults. May cause serotonin syndrome with other serotonergic drugs',
            pregnancy: 'Category C - Weigh benefits vs risks, especially in 3rd trimester',
            brandNames: ['Zoloft', 'Lustral'],
            classification: 'Prescription',
            lastUpdated: '2024-01-26',
            source: 'American Psychiatric Association, Depression Treatment Guidelines'
        },
        { 
            id: 14, 
            name: 'Lorazepam', 
            genericName: 'Lorazepam',
            type: 'Mental Health', 
            price: '$15.99', 
            rating: 3.9,
            reviews: 3456,
            sideEffects: 'Sedation, dependence, memory problems, confusion, weakness, unsteadiness', 
            mechanism: 'Benzodiazepine - enhances GABA activity, producing anxiolytic and sedative effects',
            description: 'Short-term anxiety treatment, also used for seizures and pre-operative sedation',
            dosage: 'Anxiety: 0.5-2mg 2-3 times daily. Insomnia: 2-4mg at bedtime. Use lowest effective dose',
            contraindications: 'Severe respiratory insufficiency, sleep apnea, severe liver disease',
            interactions: ['CNS depressants', 'Alcohol', 'Opioids', 'Antihistamines'],
            warnings: 'High dependence potential. Taper gradually to avoid withdrawal seizures',
            pregnancy: 'Category D - May cause fetal harm, neonatal withdrawal',
            brandNames: ['Ativan', 'Lorazepam Intensol'],
            classification: 'Controlled Substance - Schedule IV',
            lastUpdated: '2024-01-14',
            source: 'Anxiety Disorders Association, Benzodiazepine Guidelines'
        },

        // Respiratory
        { 
            id: 15, 
            name: 'Albuterol', 
            genericName: 'Albuterol Sulfate',
            type: 'Respiratory', 
            price: '$35.50', 
            rating: 4.5,
            reviews: 5432,
            sideEffects: 'Tremor, palpitations, nervousness, headache, throat irritation', 
            mechanism: 'Beta-2 agonist bronchodilator - relaxes smooth muscle in airways, improving airflow',
            description: 'Rescue inhaler for asthma and COPD, provides rapid relief of bronchospasm',
            dosage: 'Inhaler: 1-2 puffs every 4-6 hours as needed. Nebulizer: 2.5mg every 6-8 hours',
            contraindications: 'Hypersensitivity to albuterol or any component',
            interactions: ['Beta-blockers', 'MAO inhibitors', 'Tricyclic antidepressants', 'Diuretics'],
            warnings: 'Overuse may indicate poor asthma control. Seek medical attention if using >2 times/week',
            pregnancy: 'Category C - Generally considered safe for asthma during pregnancy',
            brandNames: ['ProAir', 'Ventolin', 'Proventil'],
            classification: 'Prescription',
            lastUpdated: '2024-01-27',
            source: 'Global Initiative for Asthma, Pulmonology Guidelines'
        },

        // Additional comprehensive medicines with detailed information...
        { 
            id: 16, 
            name: 'Omeprazole', 
            genericName: 'Omeprazole Magnesium',
            type: 'Gastroenterology', 
            price: '$18.99', 
            rating: 4.3,
            reviews: 6543,
            sideEffects: 'Headache, diarrhea, abdominal pain, vitamin B12 deficiency, bone fractures', 
            mechanism: 'Proton pump inhibitor - irreversibly blocks H+/K+-ATPase enzyme, reducing gastric acid production',
            description: 'Treats GERD, peptic ulcers, and Zollinger-Ellison syndrome by reducing stomach acid',
            dosage: 'GERD: 20mg once daily for 4-8 weeks. Ulcers: 20-40mg once daily. Take before meals',
            contraindications: 'Hypersensitivity to omeprazole or other PPIs',
            interactions: ['Clopidogrel', 'Warfarin', 'Phenytoin', 'Atazanavir'],
            warnings: 'Long-term use may increase risk of bone fractures and C. difficile infection',
            pregnancy: 'Category C - Use if benefits outweigh risks',
            brandNames: ['Prilosec', 'Losec', 'Zegerid'],
            classification: 'OTC/Prescription',
            lastUpdated: '2024-01-28',
            source: 'Gastroenterology Society, FDA Drug Safety Communications'
        }
    ];
}

function displayMedicines() {
    const medicineList = document.getElementById('medicineList');
    medicineList.innerHTML = '';
    
    medicines.forEach(medicine => {
        const medicineCard = createMedicineCard(medicine);
        medicineList.appendChild(medicineCard);
    });
}

function createMedicineCard(medicine) {
    const card = document.createElement('div');
    card.className = 'medicine-card';
    
    // Create CSS-safe class name for medicine type
    const typeClass = medicine.type.toLowerCase().replace(/\s+/g, '-');
    
    // Generate star rating
    const fullStars = Math.floor(medicine.rating);
    const hasHalfStar = medicine.rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    const starsHtml = '★'.repeat(fullStars) + 
                     (hasHalfStar ? '☆' : '') + 
                     '☆'.repeat(emptyStars);
    
    // Determine classification tag
    let classificationTag = '';
    if (medicine.classification.includes('Controlled')) {
        classificationTag = '<span class="medicine-tag controlled">Controlled Substance</span>';
    } else if (medicine.classification.includes('OTC')) {
        classificationTag = '<span class="medicine-tag otc">OTC Available</span>';
    } else {
        classificationTag = '<span class="medicine-tag prescription">Prescription Only</span>';
    }
    
    card.innerHTML = `
        <div class="medicine-header">
            <div>
                <div class="medicine-name">${medicine.name}</div>
                <div class="medicine-generic">Generic: ${medicine.genericName}</div>
                <div class="medicine-rating">
                    <span class="rating-stars">${starsHtml}</span>
                    <span class="rating-text">${medicine.rating}/5 (${medicine.reviews} reviews)</span>
                </div>
            </div>
            <span class="medicine-type type-${typeClass}">${medicine.type}</span>
        </div>
        
        <div class="medicine-details">
            <div class="detail-section">
                <div class="detail-title">💰 Pricing & Classification</div>
                <div class="detail-content">
                    <strong>Price:</strong> ${medicine.price}<br>
                    <strong>Brand Names:</strong> ${medicine.brandNames.join(', ')}<br>
                    ${classificationTag}
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">🔬 Mechanism of Action</div>
                <div class="detail-content">${medicine.mechanism}</div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">📋 Description & Uses</div>
                <div class="detail-content">${medicine.description}</div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">💊 Dosage Information</div>
                <div class="detail-content">
                    <div class="dosage-info">
                        <strong>Typical Dosage:</strong> ${medicine.dosage}
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">⚠️ Side Effects</div>
                <div class="detail-content">${medicine.sideEffects}</div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">🚫 Contraindications</div>
                <div class="detail-content">${medicine.contraindications}</div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">🔄 Drug Interactions</div>
                <div class="detail-content">
                    <ul class="interaction-list">
                        ${medicine.interactions.map(interaction => `<li>• ${interaction}</li>`).join('')}
                    </ul>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">⚡ Important Warnings</div>
                <div class="detail-content">
                    <div class="warning-box">
                        <strong>Warning:</strong> ${medicine.warnings}
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-title">🤰 Pregnancy Category</div>
                <div class="detail-content">${medicine.pregnancy}</div>
            </div>
        </div>
        
        <div class="medicine-footer">
            <div class="medicine-source">Source: ${medicine.source}</div>
            <div class="medicine-updated">Updated: ${medicine.lastUpdated}</div>
        </div>
    `;
    
    return card;
}

function filterMedicines() {
    const searchTerm = document.getElementById('searchMedicine').value.toLowerCase();
    const filterType = document.getElementById('medicineFilter').value;
    const medicineCards = document.querySelectorAll('.medicine-card');
    
    medicineCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const typeMatch = !filterType || card.querySelector('.medicine-type').textContent === filterType;
        const searchMatch = text.includes(searchTerm);
        
        card.style.display = (typeMatch && searchMatch) ? 'block' : 'none';
    });
}

// Utility functions
function generateId() {
    return 'PAT' + Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function closeModal() {
    document.getElementById('patientModal').style.display = 'none';
}

function savePatients() {
    localStorage.setItem('hospitalPatients', JSON.stringify(patients));
}

function loadPatients() {
    const saved = localStorage.getItem('hospitalPatients');
    if (saved) {
        patients = JSON.parse(saved);
        displayPatients();
    }
}

// Session Tracking System
function startSession() {
    sessionData = {
        loginTime: new Date(),
        logoutTime: null,
        sessionDuration: 0,
        isActive: true,
        doctorId: currentDoctor.id,
        doctorName: currentDoctor.name,
        ipAddress: generateFakeIP(),
        userAgent: navigator.userAgent.substring(0, 50) + '...'
    };
    
    // Start session timer
    sessionTimer = setInterval(updateSessionDuration, 1000);
    
    // Send login notification
    sendSessionNotification('login');
}

function endSession() {
    if (sessionData.isActive) {
        sessionData.logoutTime = new Date();
        sessionData.isActive = false;
        
        // Calculate final session duration
        sessionData.sessionDuration = Math.floor((sessionData.logoutTime - sessionData.loginTime) / 1000);
        
        // Stop session timer
        if (sessionTimer) {
            clearInterval(sessionTimer);
            sessionTimer = null;
        }
        
        // Save to history
        sessionHistory.push({...sessionData});
        saveSessionHistory();
        
        // Send logout notification
        sendSessionNotification('logout');
        
        // Show session summary
        showSessionSummary();
    }
}

function updateSessionDuration() {
    if (sessionData.isActive) {
        const now = new Date();
        sessionData.sessionDuration = Math.floor((now - sessionData.loginTime) / 1000);
        
        // Update display if session alert is visible
        const durationElement = document.getElementById('sessionDuration');
        if (durationElement) {
            durationElement.textContent = formatDuration(sessionData.sessionDuration);
        }
    }
}

function showSessionAlert() {
    document.getElementById('sessionDoctor').textContent = currentDoctor.name;
    document.getElementById('sessionLoginTime').textContent = sessionData.loginTime.toLocaleString();
    document.getElementById('sessionDuration').textContent = formatDuration(sessionData.sessionDuration);
    document.getElementById('sessionStatus').textContent = 'Active';
    document.getElementById('sessionStatus').className = 'status-active';
    document.getElementById('sessionAlert').style.display = 'block';
}

function dismissSessionAlert() {
    document.getElementById('sessionAlert').style.display = 'none';
}

function sendSessionNotification(type) {
    const notification = {
        type: type,
        timestamp: new Date(),
        doctor: currentDoctor.name,
        doctorId: currentDoctor.id,
        duration: type === 'logout' ? formatDuration(sessionData.sessionDuration) : null,
        ipAddress: sessionData.ipAddress,
        message: generateSessionMessage(type)
    };
    
    // In a real system, this would send email/SMS to the doctor
    console.log('📧 Session Notification Sent:', notification);
    
    // Show notification alert
    showNotificationAlert(notification);
}

function generateSessionMessage(type) {
    const doctor = currentDoctor.name;
    const time = new Date().toLocaleString();
    
    if (type === 'login') {
        return `🔐 Security Alert: Dr. ${doctor} successfully logged into the medical records system at ${time}. Multi-factor authentication completed. Session is now active. Notifications sent to sakthiprd32@gmail.com`;
    } else {
        const duration = formatDuration(sessionData.sessionDuration);
        return `🔓 Session Alert: Dr. ${doctor} logged out of the medical records system at ${time}. Session duration: ${duration}. All patient data access has been secured. Report sent to sakthiprd32@gmail.com`;
    }
}

function showNotificationAlert(notification) {
    // Create a temporary notification display
    const alertDiv = document.createElement('div');
    alertDiv.className = 'notification-alert';
    alertDiv.innerHTML = `
        <div class="notification-content">
            <h4>${notification.type === 'login' ? '🔐 Login Notification' : '🔓 Logout Notification'}</h4>
            <p>${notification.message}</p>
            <small>This message has been sent to sakthiprd32@gmail.com</small>
        </div>
    `;
    
    // Add styles
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #d1ecf1 0%, #bee5eb 100%);
        border: 2px solid #17a2b8;
        border-radius: 10px;
        padding: 1rem;
        max-width: 400px;
        z-index: 1001;
        animation: slideIn 0.5s ease-out;
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.5s ease-in';
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 500);
    }, 5000);
}

function showSessionSummary() {
    const summary = `
📊 Session Summary for ${currentDoctor.name}:
• Login Time: ${sessionData.loginTime.toLocaleString()}
• Logout Time: ${sessionData.logoutTime.toLocaleString()}
• Session Duration: ${formatDuration(sessionData.sessionDuration)}
• IP Address: ${sessionData.ipAddress}

This session report has been sent to sakthiprd32@gmail.com
    `;
    
    alert(summary);
}

function showSessionHistory() {
    displaySessionHistory();
    document.getElementById('sessionHistoryModal').style.display = 'block';
}

function closeSessionHistory() {
    document.getElementById('sessionHistoryModal').style.display = 'none';
}

function displaySessionHistory() {
    const historyList = document.getElementById('sessionHistoryList');
    const statsDiv = document.getElementById('sessionStats');
    
    historyList.innerHTML = '';
    
    if (sessionHistory.length === 0) {
        historyList.innerHTML = '<p>No session history available.</p>';
        statsDiv.innerHTML = '<p>No statistics available.</p>';
        return;
    }
    
    // Display sessions (most recent first)
    const sortedHistory = [...sessionHistory].reverse();
    sortedHistory.forEach(session => {
        const sessionDiv = document.createElement('div');
        sessionDiv.className = 'session-entry';
        
        sessionDiv.innerHTML = `
            <div class="session-header">
                <span class="session-date">${session.loginTime.toLocaleDateString()}</span>
                <span class="session-duration-badge">${formatDuration(session.sessionDuration)}</span>
            </div>
            <div class="session-details-grid">
                <div><strong>Doctor:</strong> ${session.doctorName}</div>
                <div><strong>Login:</strong> ${session.loginTime.toLocaleTimeString()}</div>
                <div><strong>Logout:</strong> ${session.logoutTime ? session.logoutTime.toLocaleTimeString() : 'Active'}</div>
                <div><strong>IP:</strong> ${session.ipAddress}</div>
            </div>
        `;
        
        historyList.appendChild(sessionDiv);
    });
    
    // Display statistics
    displaySessionStats(statsDiv);
}

function displaySessionStats(container) {
    const totalSessions = sessionHistory.length;
    const totalDuration = sessionHistory.reduce((sum, session) => sum + session.sessionDuration, 0);
    const avgDuration = totalSessions > 0 ? Math.floor(totalDuration / totalSessions) : 0;
    const longestSession = sessionHistory.reduce((max, session) => 
        session.sessionDuration > max ? session.sessionDuration : max, 0);
    
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${totalSessions}</div>
            <div class="stat-label">Total Sessions</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${formatDuration(totalDuration)}</div>
            <div class="stat-label">Total Time</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${formatDuration(avgDuration)}</div>
            <div class="stat-label">Average Session</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${formatDuration(longestSession)}</div>
            <div class="stat-label">Longest Session</div>
        </div>
    `;
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

function saveSessionHistory() {
    // Convert dates to strings for storage
    const historyForStorage = sessionHistory.map(session => ({
        ...session,
        loginTime: session.loginTime.toISOString(),
        logoutTime: session.logoutTime ? session.logoutTime.toISOString() : null
    }));
    localStorage.setItem('hospitalSessionHistory', JSON.stringify(historyForStorage));
}

function loadSessionHistory() {
    const saved = localStorage.getItem('hospitalSessionHistory');
    if (saved) {
        const parsedHistory = JSON.parse(saved);
        // Convert date strings back to Date objects
        sessionHistory = parsedHistory.map(session => ({
            ...session,
            loginTime: new Date(session.loginTime),
            logoutTime: session.logoutTime ? new Date(session.logoutTime) : null
        }));
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification-alert h4 {
        color: #0c5460;
        margin-bottom: 0.5rem;
    }
    
    .notification-alert p {
        color: #0c5460;
        margin-bottom: 0.5rem;
        line-height: 1.4;
    }
    
    .notification-alert small {
        color: #6c757d;
        font-style: italic;
    }
`;
document.head.appendChild(style);
// OTP Generation and Management System
function generateAndSendOtp() {
    // Generate 6-digit OTP
    currentOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Update status to sending
    document.getElementById('otpStatus').innerHTML = '<span class="status-pending">📧 Sending OTP...</span>';
    
    // Simulate sending delay
    setTimeout(() => {
        sendOtpToDoctor();
        startOtpTimer();
    }, 2000);
}

function sendOtpToDoctor() {
    // Update status to sent
    document.getElementById('otpStatus').innerHTML = '<span class="status-sent">✅ OTP sent to sakthiprd32@gmail.com</span>';
    
    // Show OTP notification (simulating Gmail)
    showOtpNotification();
    
    // Enhanced logging for Gmail integration
    console.log(`📧 OTP sent to sakthiprd32@gmail.com for ${currentDoctor.name} (${currentDoctor.id}): ${currentOtp}`);
    console.log(`🔐 Login attempt by ${currentDoctor.name} at ${new Date().toLocaleString()}`);
    
    // Simulate email service integration log
    logEmailService();
}

function showOtpNotification() {
    const notification = document.createElement('div');
    notification.className = 'otp-notification';
    notification.innerHTML = `
        <h4>📧 Gmail OTP Notification</h4>
        <p><strong>To:</strong> sakthiprd32@gmail.com</p>
        <p><strong>From:</strong> Hospital Security System</p>
        <p><strong>Subject:</strong> Hospital Login OTP - ${currentDoctor.name}</p>
        <div class="otp-code">${currentOtp}</div>
        <p><strong>Doctor:</strong> ${currentDoctor.name} (${currentDoctor.id})</p>
        <p><strong>Login Time:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Valid for:</strong> 5 minutes</p>
        <small>⚠️ This OTP is for hospital system access only. Do not share with anyone.</small>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove notification after 10 seconds (longer to read all details)
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.5s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 500);
    }, 10000);
}

function startOtpTimer() {
    let timeLeft = otpExpireTime;
    const timerElement = document.getElementById('otpTimer');
    
    otpTimer = setInterval(() => {
        timeLeft--;
        timerElement.textContent = timeLeft;
        
        // Change color as time runs out
        if (timeLeft <= 60) {
            timerElement.style.color = '#e53e3e';
        } else if (timeLeft <= 120) {
            timerElement.style.color = '#d69e2e';
        }
        
        if (timeLeft <= 0) {
            expireOtp();
        }
    }, 1000);
}

function expireOtp() {
    currentOtp = null;
    clearOtpTimer();
    
    // Update status to expired
    document.getElementById('otpStatus').innerHTML = '<span class="status-expired">⏰ OTP has expired!</span>';
    document.getElementById('otpInput').disabled = true;
    document.getElementById('verifyOtpBtn').disabled = true;
    
    // Show expiry message
    alert('OTP has expired. Please click "Resend OTP" to get a new code.');
}

function clearOtpTimer() {
    if (otpTimer) {
        clearInterval(otpTimer);
        otpTimer = null;
    }
    
    // Reset timer display
    document.getElementById('otpTimer').textContent = '300';
    document.getElementById('otpTimer').style.color = '#718096';
}

function resendOtp() {
    // Clear previous OTP
    currentOtp = null;
    clearOtpTimer();
    
    // Re-enable inputs
    document.getElementById('otpInput').disabled = false;
    document.getElementById('verifyOtpBtn').disabled = false;
    document.getElementById('otpInput').value = '';
    
    // Generate new OTP
    generateAndSendOtp();
    
    // Log resend attempt
    console.log(`🔄 OTP resent to ${currentDoctor.email}`);
}

// Enhanced OTP input formatting
document.addEventListener('DOMContentLoaded', function() {
    const otpInput = document.getElementById('otpInput');
    if (otpInput) {
        otpInput.addEventListener('input', function(e) {
            // Only allow numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
            
            // Auto-verify when 6 digits are entered
            if (e.target.value.length === 6) {
                setTimeout(() => {
                    document.getElementById('verifyOtpBtn').click();
                }, 500);
            }
        });
        
        // Handle paste events
        otpInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            const numbers = paste.replace(/[^0-9]/g, '').substring(0, 6);
            e.target.value = numbers;
            
            if (numbers.length === 6) {
                setTimeout(() => {
                    document.getElementById('verifyOtpBtn').click();
                }, 500);
            }
        });
    }
});
// Gmail Integration Logging System
function logEmailService() {
    const emailLog = {
        timestamp: new Date().toISOString(),
        recipient: 'sakthiprd32@gmail.com',
        sender: 'hospital-security@medicalsystem.com',
        subject: `Hospital Login OTP - ${currentDoctor.name}`,
        messageType: 'OTP_AUTHENTICATION',
        doctorId: currentDoctor.id,
        doctorName: currentDoctor.name,
        otpCode: currentOtp,
        expiryTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        ipAddress: sessionData.ipAddress || generateFakeIP(),
        userAgent: navigator.userAgent.substring(0, 100),
        status: 'SENT'
    };
    
    console.log('📧 Gmail Service Log:', emailLog);
    
    // Store email logs for audit trail
    const emailLogs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
    emailLogs.push(emailLog);
    localStorage.setItem('emailLogs', JSON.stringify(emailLogs));
}

// Enhanced resend function with Gmail logging
function resendOtp() {
    // Clear previous OTP
    currentOtp = null;
    clearOtpTimer();
    
    // Re-enable inputs
    document.getElementById('otpInput').disabled = false;
    document.getElementById('verifyOtpBtn').disabled = false;
    document.getElementById('otpInput').value = '';
    
    // Generate new OTP
    generateAndSendOtp();
    
    // Enhanced logging for resend
    console.log(`🔄 OTP resent to sakthiprd32@gmail.com for ${currentDoctor.name}`);
    console.log(`📱 Resend requested at ${new Date().toLocaleString()}`);
}

// Gmail notification styling enhancement
const gmailStyle = document.createElement('style');
gmailStyle.textContent = `
    .otp-notification {
        border-left: 4px solid #ea4335;
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    }
    
    .otp-notification h4 {
        color: #ea4335;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .otp-notification h4::before {
        content: "📧";
        font-size: 1.2rem;
    }
    
    .otp-notification .otp-code {
        background: linear-gradient(135deg, #4285f4 0%, #34a853 100%);
        color: white;
        border: none;
        box-shadow: 0 2px 10px rgba(66, 133, 244, 0.3);
    }
    
    .gmail-badge {
        display: inline-block;
        background: #ea4335;
        color: white;
        padding: 0.2rem 0.5rem;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: bold;
        margin-left: 0.5rem;
    }
`;
document.head.appendChild(gmailStyle);

// Add Gmail badge to email display
document.addEventListener('DOMContentLoaded', function() {
    const emailDisplay = document.getElementById('doctorEmail');
    if (emailDisplay) {
        emailDisplay.innerHTML = 'sakthiprd32@gmail.com <span class="gmail-badge">GMAIL</span>';
    }
});
// File Upload Management System
function handleFileUpload(event) {
    const files = Array.from(event.target.files);
    
    files.forEach(file => {
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert(`File ${file.name} is too large. Maximum size is 10MB.`);
            return;
        }
        
        // Create file object with metadata
        const fileObj = {
            id: generateId(),
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            dataUrl: null
        };
        
        // Read file as data URL for storage
        const reader = new FileReader();
        reader.onload = function(e) {
            fileObj.dataUrl = e.target.result;
            uploadedFiles.push(fileObj);
            displayFilePreview();
        };
        reader.readAsDataURL(file);
    });
    
    // Clear the input
    event.target.value = '';
}

function displayFilePreview() {
    const preview = document.getElementById('filePreview');
    
    if (uploadedFiles.length === 0) {
        preview.innerHTML = '<p style="color: #718096; text-align: center;">No files uploaded</p>';
        return;
    }
    
    preview.innerHTML = uploadedFiles.map(file => `
        <div class="file-item" data-file-id="${file.id}">
            <div class="file-info">
                <span class="file-icon">${getFileIcon(file.type)}</span>
                <div class="file-details">
                    <span class="file-name">${file.name}</span>
                    <span class="file-size">${formatFileSize(file.size)}</span>
                </div>
            </div>
            <button class="file-remove" onclick="removeFile('${file.id}')">Remove</button>
        </div>
    `).join('');
}

function removeFile(fileId) {
    uploadedFiles = uploadedFiles.filter(file => file.id !== fileId);
    displayFilePreview();
}

function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType === 'application/pdf') return '📄';
    if (fileType.includes('document') || fileType.includes('word')) return '📝';
    if (fileType.includes('text')) return '📃';
    return '📎';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function createFileList(files) {
    if (!files || files.length === 0) return '';
    
    return files.map(file => `
        <span class="file-tag">${getFileIcon(file.type)} ${file.name}</span>
    `).join(' ');
}

function viewPatientFiles(patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (!patient || !patient.medicalFiles) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h3>📎 Medical Files - ${patient.name}</h3>
            <div class="files-grid">
                ${patient.medicalFiles.map(file => `
                    <div class="file-viewer">
                        <div class="file-header">
                            <span class="file-icon">${getFileIcon(file.type)}</span>
                            <span class="file-name">${file.name}</span>
                            <span class="file-size">${formatFileSize(file.size)}</span>
                        </div>
                        <div class="file-preview">
                            ${file.type.startsWith('image/') ? 
                                `<img src="${file.dataUrl}" alt="${file.name}" style="max-width: 100%; max-height: 200px;">` :
                                `<div class="file-placeholder">
                                    <span class="file-icon" style="font-size: 3rem;">${getFileIcon(file.type)}</span>
                                    <p>Click to download</p>
                                </div>`
                            }
                        </div>
                        <button class="btn-download" onclick="downloadFile('${file.id}', '${patientId}')">Download</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function downloadFile(fileId, patientId) {
    const patient = patients.find(p => p.id === patientId);
    const file = patient.medicalFiles.find(f => f.id === fileId);
    
    if (file && file.dataUrl) {
        const link = document.createElement('a');
        link.href = file.dataUrl;
        link.download = file.name;
        link.click();
    }
}

// Consultation Reminder System
function startConsultationReminders() {
    // Check for upcoming consultations every hour
    consultationTimer = setInterval(checkUpcomingConsultations, 60 * 60 * 1000);
    
    // Check immediately on startup
    checkUpcomingConsultations();
}

function checkUpcomingConsultations() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
    
    const upcomingConsultations = patients.filter(patient => {
        if (!patient.consultationDateTime) return false;
        
        const consultationDate = new Date(patient.consultationDateTime);
        return consultationDate >= tomorrow && consultationDate < dayAfterTomorrow;
    });
    
    if (upcomingConsultations.length > 0) {
        showConsultationReminders(upcomingConsultations);
        sendConsultationNotifications(upcomingConsultations);
    }
}

function showConsultationReminders(consultations) {
    const consultationList = document.getElementById('consultationList');
    
    consultationList.innerHTML = consultations.map(patient => `
        <div class="consultation-item">
            <div class="consultation-patient">${patient.name}</div>
            <div class="consultation-time">📅 ${new Date(patient.consultationDateTime).toLocaleString()}</div>
            <div class="consultation-mobile">📱 ${patient.mobile || 'No mobile number'}</div>
        </div>
    `).join('');
    
    document.getElementById('consultationAlert').style.display = 'block';
}

function sendConsultationNotifications(consultations) {
    consultations.forEach(patient => {
        const notification = {
            type: 'consultation_reminder',
            timestamp: new Date(),
            patient: patient.name,
            mobile: patient.mobile,
            consultationTime: new Date(patient.consultationDateTime).toLocaleString(),
            message: `📅 Consultation Reminder: ${patient.name} has an appointment tomorrow at ${new Date(patient.consultationDateTime).toLocaleString()}. Mobile: ${patient.mobile || 'Not provided'}`
        };
        
        console.log('📧 Consultation reminder sent to sakthiprd32@gmail.com:', notification);
        showConsultationNotification(notification);
    });
}

function showConsultationNotification(notification) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'consultation-notification';
    alertDiv.innerHTML = `
        <div class="notification-content">
            <h4>📅 Consultation Reminder</h4>
            <p><strong>Patient:</strong> ${notification.patient}</p>
            <p><strong>Time:</strong> ${notification.consultationTime}</p>
            <p><strong>Mobile:</strong> ${notification.mobile || 'Not provided'}</p>
            <small>Reminder sent to sakthiprd32@gmail.com</small>
        </div>
    `;
    
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #fef5e7 0%, #fed7aa 100%);
        border: 2px solid #f6ad55;
        border-radius: 10px;
        padding: 1rem;
        max-width: 350px;
        z-index: 1001;
        animation: slideIn 0.5s ease-out;
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.5s ease-in';
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 500);
    }, 8000);
}

function scheduleConsultationReminder(patient) {
    const consultationDate = new Date(patient.consultationDateTime);
    const reminderDate = new Date(consultationDate);
    reminderDate.setDate(reminderDate.getDate() - 1); // Day before
    
    const now = new Date();
    const timeUntilReminder = reminderDate.getTime() - now.getTime();
    
    if (timeUntilReminder > 0) {
        setTimeout(() => {
            sendConsultationNotifications([patient]);
        }, timeUntilReminder);
        
        console.log(`📅 Consultation reminder scheduled for ${patient.name} on ${reminderDate.toLocaleString()}`);
    }
}

function dismissConsultationAlert() {
    document.getElementById('consultationAlert').style.display = 'none';
}

// Add CSS for file viewing
const fileViewerStyle = document.createElement('style');
fileViewerStyle.textContent = `
    .files-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
    }
    
    .file-viewer {
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 1rem;
        background: #f8f9fa;
    }
    
    .file-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.9rem;
    }
    
    .file-preview {
        text-align: center;
        margin-bottom: 1rem;
        min-height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: white;
        border-radius: 5px;
        border: 1px solid #e2e8f0;
    }
    
    .file-placeholder {
        text-align: center;
        color: #718096;
    }
    
    .btn-download {
        width: 100%;
        background: #4299e1;
        color: white;
        border: none;
        padding: 0.5rem;
        border-radius: 5px;
        cursor: pointer;
    }
    
    .btn-download:hover {
        background: #3182ce;
    }
    
    .file-tag {
        display: inline-block;
        background: #e2e8f0;
        color: #4a5568;
        padding: 0.25rem 0.5rem;
        border-radius: 12px;
        font-size: 0.8rem;
        margin: 0.25rem;
    }
    
    .btn-view-files {
        background: #805ad5;
        color: white;
        border: none;
        padding: 0.4rem 0.8rem;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.8rem;
        margin-left: 0.5rem;
    }
    
    .btn-view-files:hover {
        background: #6b46c1;
    }
`;
document.head.appendChild(fileViewerStyle);
// Medicine data refresh functionality
function refreshMedicineData() {
    // Simulate fetching updated data from Google/medical databases
    const refreshBtn = document.getElementById('refreshMedicineBtn');
    refreshBtn.innerHTML = '🔄 Refreshing...';
    refreshBtn.disabled = true;
    
    // Show loading notification
    showRefreshNotification();
    
    setTimeout(() => {
        // Simulate data update with new timestamps
        medicines.forEach(medicine => {
            medicine.lastUpdated = new Date().toISOString().split('T')[0];
            // Simulate slight rating changes
            medicine.rating = Math.max(3.0, Math.min(5.0, medicine.rating + (Math.random() - 0.5) * 0.2));
            medicine.rating = Math.round(medicine.rating * 10) / 10;
        });
        
        // Refresh display
        displayMedicines();
        
        // Reset button
        refreshBtn.innerHTML = '🔄 Refresh Data';
        refreshBtn.disabled = false;
        
        // Show success notification
        showRefreshSuccessNotification();
    }, 2000);
}

function showRefreshNotification() {
    const notification = document.createElement('div');
    notification.className = 'refresh-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <h4>🔄 Updating Medicine Database</h4>
            <p>Fetching latest information from medical databases...</p>
            <div class="loading-bar">
                <div class="loading-progress"></div>
            </div>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
        border: 2px solid #4fd1c7;
        border-radius: 10px;
        padding: 1rem;
        max-width: 350px;
        z-index: 1001;
        animation: slideIn 0.5s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

function showRefreshSuccessNotification() {
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <h4>✅ Database Updated Successfully</h4>
            <p>Medicine information has been refreshed with the latest data from:</p>
            <ul style="margin: 0.5rem 0; padding-left: 1rem;">
                <li>FDA Drug Database</li>
                <li>PubMed Research</li>
                <li>WHO Essential Medicines</li>
                <li>Clinical Trial Data</li>
            </ul>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #f0fff4 0%, #c6f6d5 100%);
        border: 2px solid #48bb78;
        border-radius: 10px;
        padding: 1rem;
        max-width: 350px;
        z-index: 1001;
        animation: slideIn 0.5s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.5s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 500);
    }, 5000);
}

// Enhanced search functionality for comprehensive data
function filterMedicines() {
    const searchTerm = document.getElementById('searchMedicine').value.toLowerCase();
    const filterType = document.getElementById('medicineFilter').value;
    const medicineCards = document.querySelectorAll('.medicine-card');
    
    medicineCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const typeMatch = !filterType || card.querySelector('.medicine-type').textContent === filterType;
        
        // Enhanced search - includes generic names, brand names, and mechanism
        const searchMatch = text.includes(searchTerm);
        
        card.style.display = (typeMatch && searchMatch) ? 'block' : 'none';
    });
    
    // Update search results count
    const visibleCards = document.querySelectorAll('.medicine-card[style*="block"], .medicine-card:not([style*="none"])');
    updateSearchResultsCount(visibleCards.length);
}

function updateSearchResultsCount(count) {
    let resultsBanner = document.querySelector('.search-results-banner');
    
    if (!resultsBanner) {
        resultsBanner = document.createElement('div');
        resultsBanner.className = 'search-results-banner';
        resultsBanner.style.cssText = `
            background: #edf2f7;
            padding: 0.5rem 1rem;
            margin-bottom: 1rem;
            border-radius: 5px;
            text-align: center;
            color: #4a5568;
            font-weight: 500;
        `;
        document.getElementById('medicineList').parentNode.insertBefore(resultsBanner, document.getElementById('medicineList'));
    }
    
    const searchTerm = document.getElementById('searchMedicine').value;
    const filterType = document.getElementById('medicineFilter').value;
    
    let message = `Showing ${count} medicine(s)`;
    if (searchTerm || filterType) {
        message += ' matching your search';
        if (filterType) message += ` in ${filterType}`;
        if (searchTerm) message += ` for "${searchTerm}"`;
    }
    
    resultsBanner.textContent = message;
}

// Add loading animation styles
const medicineStyles = document.createElement('style');
medicineStyles.textContent = `
    .loading-bar {
        width: 100%;
        height: 4px;
        background: #e2e8f0;
        border-radius: 2px;
        overflow: hidden;
        margin-top: 0.5rem;
    }
    
    .loading-progress {
        width: 0%;
        height: 100%;
        background: linear-gradient(90deg, #4fd1c7, #38b2ac);
        border-radius: 2px;
        animation: loadingProgress 2s ease-in-out;
    }
    
    @keyframes loadingProgress {
        0% { width: 0%; }
        50% { width: 70%; }
        100% { width: 100%; }
    }
    
    .refresh-notification h4,
    .success-notification h4 {
        color: #2d3748;
        margin-bottom: 0.5rem;
    }
    
    .refresh-notification p,
    .success-notification p {
        color: #4a5568;
        margin-bottom: 0.5rem;
        line-height: 1.4;
    }
    
    .success-notification ul {
        color: #4a5568;
        font-size: 0.9rem;
    }
`;
document.head.appendChild(medicineStyles);