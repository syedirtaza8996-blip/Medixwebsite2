const webhookURL = "https://ournewprojects.app.n8n.cloud/webhook/medix-admin";

// Normalize Google Sheets column names
function normalize(key) {
    return String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Read a value using possible column names
function getValue(row, ...names) {
    for (const name of names) {
        const key = Object.keys(row).find(
            k => normalize(k) === normalize(name)
        );

        if (key !== undefined && row[key] !== "") {
            return row[key] ?? "";
        }
    }
    return "";
}

// Collect rows from n8n response
function collectRows(data) {
    if (Array.isArray(data)) {
        return data.flatMap(item =>
            item && typeof item === "object"
                ? collectRows(item)
                : []
        );
    }

    if (data && typeof data === "object") {
        const rows = [];

        for (const value of Object.values(data)) {
            if (Array.isArray(value)) {
                rows.push(...collectRows(value));
            }
        }

        if (rows.length === 0 &&
            Object.keys(data).length > 0) {
            return [data];
        }

        return rows;
    }

    return [];
}

// Identify records by their columns
function identifyRows(rows) {
    const result = {
        patients: [],
        appointments: [],
        doctors: [],
        medical: []
    };

    rows.forEach(row => {
        const keys = Object.keys(row).map(normalize);

        if (keys.includes("appointmentid")) {
            result.appointments.push(row);
        }
        else if (
            keys.includes("doctorid") ||
            keys.includes("speciality") ||
            keys.includes("specialty")
        ) {
            result.doctors.push(row);
        }
        else if (
            keys.includes("topic") ||
            keys.includes("safetynotes")
        ) {
            result.medical.push(row);
        }
        else if (
            keys.includes("patientid") &&
            (keys.includes("name") || keys.includes("age"))
        ) {
            result.patients.push(row);
        }
    });

    return result;
}

// Display records in a table
function displayTable(tableId, rows, columns) {
    const table = document.getElementById(tableId);

    if (!table) return;

    table.innerHTML = "";

    if (rows.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");

        td.colSpan = columns.length;
        td.textContent = "No records available.";

        tr.appendChild(td);
        table.appendChild(tr);
        return;
    }

    rows.forEach(row => {
        const tr = document.createElement("tr");

        columns.forEach(column => {
            const td = document.createElement("td");
            td.textContent = getValue(row, ...column.keys) || "-";
            tr.appendChild(td);
        });

        table.appendChild(tr);
    });
}

// Load dashboard data
async function loadDashboard() {
    try {
        const response = await fetch(webhookURL, {
            method: "GET"
        });

        if (!response.ok) {
            throw new Error("HTTP Error: " + response.status);
        }

        const data = await response.json();

        console.log("Dashboard Data:", data);

        const rows = collectRows(data);
        const records = identifyRows(rows);

        // Update statistics
        document.getElementById("totalPatients").textContent =
            records.patients.length;

        document.getElementById("totalAppointments").textContent =
            records.appointments.length;

        document.getElementById("totalDoctors").textContent =
            records.doctors.length;

        // Patients table
        displayTable("patientsTable", records.patients, [
            { keys: ["patient ID"] },
            { keys: ["name"] },
            { keys: ["age"] },
            { keys: ["phone"] },
            { keys: ["gender"] }
        ]);

        // Appointments table
        displayTable("appointmentsTable", records.appointments, [
            { keys: ["appointment ID"] },
            { keys: ["patient ID"] },
            { keys: ["doctor name", "doctor"] },
            { keys: ["date"] },
            { keys: ["time"] },
            { keys: ["status"] }
        ]);

        // Doctors table
        displayTable("doctorsTable", records.doctors, [
            { keys: ["doctor ID"] },
            { keys: ["doctor name"] },
            { keys: ["speciality", "specialty"] },
            { keys: ["available days"] },
            { keys: ["available time"] },
            { keys: ["fee"] }
        ]);

        // Medical information table
        displayTable("medicalTable", records.medical, [
            { keys: ["topic"] },
            { keys: ["information"] },
            { keys: ["safety notes"] }
        ]);

    } catch (error) {
        console.error("Dashboard Error:", error);
    }
}

loadDashboard();