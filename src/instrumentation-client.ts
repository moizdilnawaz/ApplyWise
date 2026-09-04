import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";
const sentryDsn=process.env.NEXT_PUBLIC_SENTRY_DSN;
if(sentryDsn)Sentry.init({dsn:sentryDsn,environment:process.env.NEXT_PUBLIC_VERCEL_ENV??process.env.NODE_ENV,sendDefaultPii:false,tracesSampleRate:0.02,beforeSend(event){delete event.user;if(event.request){delete event.request.cookies;delete event.request.data;delete event.request.headers}return event}});
const posthogKey=process.env.NEXT_PUBLIC_POSTHOG_KEY;
if(posthogKey&&localStorage.getItem("applywise:analytics-consent")==="granted")posthog.init(posthogKey,{api_host:"https://us.i.posthog.com",autocapture:false,capture_pageview:false,capture_pageleave:false,disable_session_recording:true,persistence:"localStorage",person_profiles:"identified_only",respect_dnt:true});
export const onRouterTransitionStart=Sentry.captureRouterTransitionStart;
