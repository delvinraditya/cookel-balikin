ALTER TABLE "loans" ADD COLUMN "payment_method" text;--> statement-breakpoint
ALTER TABLE "loans" ADD COLUMN "payment_label" text;--> statement-breakpoint
ALTER TABLE "loans" ADD COLUMN "payment_account" text;--> statement-breakpoint
ALTER TABLE "loans" ADD CONSTRAINT "loans_payment_fields" CHECK (("loans"."payment_method" is null and "loans"."payment_label" is null and "loans"."payment_account" is null)
        or ("loans"."type" = 'uang' and "loans"."payment_method" is not null and (
          ("loans"."payment_method" = 'qris' and "loans"."payment_label" is null and "loans"."payment_account" is null)
          or ("loans"."payment_method" = 'label' and "loans"."payment_label" is not null and "loans"."payment_account" is not null)
        )));