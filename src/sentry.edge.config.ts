import * as Sentry from "@sentry/nextjs";
const dsn=process.env.SENTRY_DSN;
if(dsn)Sentry.init({dsn,environment:process.env.VERCEL_ENV??process.env.NODE_ENV,sendDefaultPii:false,tracesSampleRate:0.02,beforeSend(event){delete event.user;if(event.request){delete event.request.cookies;delete event.request.data;delete event.request.headers}return event}});
