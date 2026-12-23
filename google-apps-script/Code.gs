/* Portfolio contact form -> Gmail.
   Paste into a new project at script.google.com, then deploy it as a web app:
   Execute as: Me. Who has access: Anyone. */
const TO = 'mathertahirr@gmail.com';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const clean = (value, max) => String(value || '').trim().slice(0, max);
    const oneLine = (value, max) => clean(value, max).replace(/[\r\n]+/g, ' ');

    const name = oneLine(data.name, 100);
    const email = oneLine(data.email, 200);
    const subject = oneLine(data.subject, 150);
    const message = clean(data.message, 5000);

    if (!name || !subject || !message || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email)) {
      return reply({ ok: false, error: 'Invalid fields' });
    }

    MailApp.sendEmail({
      to: TO,
      replyTo: email, // pressing Reply in Gmail answers the visitor
      name: 'Portfolio contact form',
      subject: 'Portfolio: ' + subject,
      body: message + '\n\nFrom: ' + name + '\nEmail: ' + email,
    });
    return reply({ ok: true });
  } catch (error) {
    console.error(error); // visible under Executions
    return reply({ ok: false, error: 'Could not send' });
  }
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Run this once from the editor to grant permission and send yourself a test. */
function testEmail() {
  const sample = { name: 'Test', email: TO, subject: 'It works', message: 'Your contact form script can send email.' };
  console.log(doPost({ postData: { contents: JSON.stringify(sample) } }).getContent());
}
