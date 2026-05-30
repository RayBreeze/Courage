export async function askAI(
  prompt: string
) {
  try {
    const response = await fetch(
      "http://localhost:3001/api/generate",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      }
    );

    // Backend failed
    if (!response.ok) {
      return {
        message:
          "BACKEND FAILURE.\n\nTHE MACHINE APPEARS\nDEEPLY UNWELL.",
      };
    }

    const data =
      await response.json();

    return {
      message:
        data.message ||
        "SYSTEM ERROR.",
    };
  } catch (error) {
    console.error(error);

    return {
      message:
        "CONNECTION FAILURE.\n\nIS THE SERVER\nEVEN ALIVE?",
    };
  }
}