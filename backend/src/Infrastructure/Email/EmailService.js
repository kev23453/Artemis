const nodemailer = require("nodemailer");
const logger = require("../Logger/logger");

class EmailService {
    constructor({ host, port, user, password, from }) {
        this.transporter = nodemailer.createTransport({
            host,
            port,
            secure: false,
            auth: { user, pass: password }
        });
        this.from = from;
    }

    async sendMail(to, subject, html) {
        try {
            await this.transporter.sendMail({ from: this.from, to, subject, html });
            logger.info(`Correo enviado a ${to}: ${subject}`);
            return true;
        }
        catch (err) {
            logger.error(`Error enviando correo a ${to}: ${subject}`, { error: err.message, stack: err.stack });
            throw err;
        }
    }
}

module.exports = EmailService;
