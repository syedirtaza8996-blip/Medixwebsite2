const appointmentForm = document.getElementById("appointmentForm");

appointmentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = {
        patientName: document.getElementById("patientName").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        age: document.getElementById("age").value,
        department: document.getElementById("department").value,
        doctor: document.getElementById("doctor").value,
        appointmentDate: document.getElementById("appointmentDate").value,
        appointmentTime: document.getElementById("appointmentTime").value,
        message: document.getElementById("message").value
    };

    try {
        const response = await fetch(
            "https://ournewprojects.app.n8n.cloud/webhook/medix-appointment",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            }
        );

        if (!response.ok) {
            throw new Error("Appointment request failed");
        }

        alert("Your appointment request has been submitted successfully!");
        appointmentForm.reset();

    } catch (error) {
        alert("Something went wrong. Please try again.");
        console.error(error);
    }
});