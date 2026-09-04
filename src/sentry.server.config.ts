import * as Sentry from "@sentry/nextjs";
const dsn=process.env.SENTRY_DSN;
if(dsn)Sentry.init({dsn,environment:process.env.VERCEL_ENV??process.env.NODE_ENV,sendDefaultPii:false,tracesSampleRate:0.05,beforeSend(event){if(event.request){delete event.request.cookies;delete event.request.data;delete event.request.headers}delete event.user;return event}});
