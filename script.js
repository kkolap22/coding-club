document.addEventListener('DOMContentLoaded', function() {
    // Current date management
    let currentDate = new Date();
    
    // Sample student data (in a real app, this would come from a database)
    const students = [];
    
    // Generate 30 students
    for (let i = 1; i <= 30; i++) {
        students.push({
            id: `STU${i.toString().padStart(3, '0')}`,
            name: `Student ${i}`,
            attendance: {} // Will store dates and status
        });
    }
    
    // DOM elements
    const studentsContainer = document.getElementById('students-container');
    const searchInput = document.getElementById('search');
    const currentDateElement = document.getElementById('current-date');
    const prevDateBtn = document.getElementById('prev-date');
    const nextDateBtn = document.getElementById('next-date');
    const saveBtn = document.getElementById('save-btn');
    const exportCsvBtn = document.getElementById('export-csv');
    const clearDataBtn = document.getElementById('clear-data');
    const totalStudentsElement = document.getElementById('total-students');
    const presentCountElement = document.getElementById('present-count');
    const absentCountElement = document.getElementById('absent-count');
    
    // Format date as YYYY-MM-DD for consistent storage
    function formatDate(date) {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // Format date for display
    function formatDateDisplay(date) {
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }
    
    // Update the date display
    function updateDateDisplay() {
        currentDateElement.textContent = formatDateDisplay(currentDate);
    }
    
    // Load attendance data from localStorage
    function loadAttendanceData() {
        const savedData = localStorage.getItem('attendanceData');
        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                students.forEach(student => {
                    if (parsedData[student.id]) {
                        student.attendance = parsedData[student.id];
                    }
                });
            } catch (e) {
                console.error('Error loading attendance data:', e);
            }
        }
    }
    
    // Save attendance data to localStorage
    function saveAttendanceData() {
        const dataToSave = {};
        students.forEach(student => {
            dataToSave[student.id] = student.attendance;
        });
        
        localStorage.setItem('attendanceData', JSON.stringify(dataToSave));
        
        // Show confirmation
        alert('Attendance data saved successfully!');
    }
    
    // Render student cards
    function renderStudents(filter = '') {
        studentsContainer.innerHTML = '';
        
        const filteredStudents = students.filter(student => 
            student.name.toLowerCase().includes(filter.toLowerCase()) || 
            student.id.toLowerCase().includes(filter.toLowerCase())
        );
        
        totalStudentsElement.textContent = students.length;
        let presentCount = 0;
        let absentCount = 0;
        
        filteredStudents.forEach(student => {
            const card = document.createElement('div');
            card.className = 'student-card';
            
            const dateKey = formatDate(currentDate);
            const status = student.attendance[dateKey] || '';
            
            if (status === 'present') presentCount++;
            if (status === 'absent') absentCount++;
            
            card.innerHTML = `
                <div class="student-info">
                    <div class="student-name">${student.name}</div>
                    <div class="student-id">${student.id}</div>
                </div>
                <div class="attendance-toggle">
                    <button class="toggle-btn ${status === 'present' ? 'active' : ''}" 
                            data-student="${student.id}" data-status="present">Present</button>
                    <button class="toggle-btn ${status === 'absent' ? 'absent' : ''}" 
                            data-student="${student.id}" data-status="absent">Absent</button>
                </div>
            `;
            
            studentsContainer.appendChild(card);
        });
        
        presentCountElement.textContent = presentCount;
        absentCountElement.textContent = absentCount;
    }
    
    // Handle attendance toggle
    function handleAttendanceToggle(e) {
        if (e.target.classList.contains('toggle-btn')) {
            const studentId = e.target.getAttribute('data-student');
            const status = e.target.getAttribute('data-status');
            const dateKey = formatDate(currentDate);
            
            // Find the student
            const student = students.find(s => s.id === studentId);
            if (student) {
                // Update attendance status
                student.attendance[dateKey] = status;
                
                // Update UI
                const toggleButtons = e.target.parentElement.querySelectorAll('.toggle-btn');
                toggleButtons.forEach(btn => {
                    btn.classList.remove('active', 'absent');
                    if (btn.getAttribute('data-status') === status) {
                        btn.classList.add(status === 'present' ? 'active' : 'absent');
                    }
                });
                
                // Update counters
                updateCounters();
            }
        }
    }
    
    // Update the counter displays
    function updateCounters() {
        const dateKey = formatDate(currentDate);
        let presentCount = 0;
        let absentCount = 0;
        
        students.forEach(student => {
            if (student.attendance[dateKey] === 'present') presentCount++;
            if (student.attendance[dateKey] === 'absent') absentCount++;
        });
        
        presentCountElement.textContent = presentCount;
        absentCountElement.textContent = absentCount;
    }
    
    // Export data as CSV
    function exportToCSV() {
        const dateKey = formatDate(currentDate);
        let csv = 'Student ID,Student Name,Attendance Status\n';
        
        students.forEach(student => {
            const status = student.attendance[dateKey] || 'Not marked';
            csv += `${student.id},${student.name},${status}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_${dateKey}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // Clear all attendance data
    function clearAllData() {
        if (confirm('Are you sure you want to clear all attendance data? This cannot be undone.')) {
            localStorage.removeItem('attendanceData');
            students.forEach(student => {
                student.attendance = {};
            });
            renderStudents();
            alert('All attendance data has been cleared.');
        }
    }
    
    // Event listeners
    searchInput.addEventListener('input', () => {
        renderStudents(searchInput.value);
    });
    
    prevDateBtn.addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() - 1);
        updateDateDisplay();
        renderStudents(searchInput.value);
    });
    
    nextDateBtn.addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() + 1);
        updateDateDisplay();
        renderStudents(searchInput.value);
    });
    
    saveBtn.addEventListener('click', saveAttendanceData);
    
    exportCsvBtn.addEventListener('click', exportToCSV);
    
    clearDataBtn.addEventListener('click', clearAllData);
    
    studentsContainer.addEventListener('click', handleAttendanceToggle);
    
    // Initialize the app
    loadAttendanceData();
    updateDateDisplay();
    renderStudents();
});