import nodemailer from "nodemailer";

export async function POST(req: Request) {
  const { nama, email, pesan } = await req.json();
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: process.env.ADMIN_EMAIL,
    subject: `Pesan baru dari ${nama} - Tarna AI`,
    text: `Nama: ${nama}\nEmail: ${email}\n\nPesan:\n${pesan}`,
  });
  return Response.json({ ok: true });
}
