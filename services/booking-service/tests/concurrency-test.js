
const URL = "http://localhost:3002/bookings";

// Two users trying to book the same seat simultaneously
async function testConcurrency() {
    const users = [3, 4];

    const requests = users.map(user_id =>
        fetch(URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_id,
                showtime_id: 1,
                seat_id: 4
            })
        })
    );

    const responses = await Promise.all(requests);

    for (let i = 0; i < responses.length; i++) {
        const data = await responses[i].json();

        console.log(`User ${users[i]}:`);
        console.log(`Status: ${responses[i].status}`);
        console.log(data);
        console.log("------------------------");
    }
}

testConcurrency().catch(console.error);
