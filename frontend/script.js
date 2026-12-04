async function getMessage() {
    const messageElement = document.getElementById("message");

    messageElement.innerText = "Loading...";
    messageElement.classList.add("show");

    try {
        const response = await fetch(window.BACKEND_URL);

        if (!response.ok) {
            throw new Error("Backend API not available");
        }

        const data = await response.json();

        messageElement.innerText = "✓ " + data.message;

    } catch (error) {
        messageElement.innerText = "✗ Error: " + error.message;
    }
}
