CREATE TABLE enquiries (
  id TEXT PRIMARY KEY,
  submitted INTEGER NOT NULL,
  limiter TEXT NOT NULL,
  person TEXT NOT NULL,
  contact TEXT NOT NULL,
  city TEXT NOT NULL,
  company TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  email_state TEXT NOT NULL,
  whatsapp_state TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX enquiries_time ON enquiries(submitted);
--> statement-breakpoint
CREATE INDEX enquiries_limit ON enquiries(limiter,submitted);
