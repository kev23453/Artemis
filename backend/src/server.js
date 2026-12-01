const config = require("./Infrastructure/Config/config");
const app = require("./app");
const { emailOutboxWorker } = require("./container");

const PORT = config.server.port || 7200;

const startServer = () => {
    app.listen(PORT, ()=> {
        console.log(`Server is running on port: ${PORT}`);
        if (config.env !== "test") {
            emailOutboxWorker.start();
            console.log("Email outbox worker started");
        }
    })
}

startServer();
