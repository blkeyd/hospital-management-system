import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import Pusher from 'pusher';

@Injectable()
export class NotificationService {
  async sendEmail(to: string, subject: string, html: string) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject,
        html,
      });
      console.log('Email sent to ' + to);
    } catch (err) {
      console.log('Email failed: ' + err.message);
    }
  }

  async notify(message: string, type: string) {
    try {
      const pusher = new Pusher({
        appId: process.env.PUSHER_APP_ID as string,
        key: process.env.PUSHER_KEY as string,
        secret: process.env.PUSHER_SECRET as string,
        cluster: process.env.PUSHER_CLUSTER as string,
        useTLS: true,
      });

      await pusher.trigger('admin-channel', 'admin-event', {
        message,
        type,
        time: new Date().toISOString(),
      });
      console.log('Notification sent: ' + message);
    } catch (err) {
      console.log('Notification failed: ' + err.message);
    }
  }
}