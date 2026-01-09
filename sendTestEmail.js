const mailer = require('./utils/mailer');

async function main() {
    const args = process.argv.slice(2);
    if (args.length < 1) {
        console.error('Usage: node sendTestEmail.js recipient@example.com');
        process.exit(1);
    }
    const to = args[0];
    try {
        const info = await mailer.sendMail({
            to,
            subject: 'Test email from Karnataka Scholarship Portal',
            text: 'This is a test email to verify SMTP configuration.',
            html: '<p>This is a <strong>test email</strong> to verify SMTP configuration.</p>'
        });
        console.log('sendTestEmail: result:', info);
        console.log('If using Ethereal, look for the preview URL above in the logs.');
    } catch (err) {
        console.error('sendTestEmail: failed to send:', err && err.message ? err.message : err);
        process.exit(1);
    }
}

main();
