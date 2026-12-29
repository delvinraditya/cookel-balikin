CREATE TABLE "borrowers" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "borrowers_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"contact" text,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "loans" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "loans_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"borrower_id" integer NOT NULL,
	"type" text NOT NULL,
	"amount" integer,
	"item_name" text,
	"quantity" integer,
	"loaned_at" date NOT NULL,
	"due_at" date,
	"returned_at" date,
	"note" text,
	CONSTRAINT "loans_type_fields" CHECK (("loans"."type" = 'uang' and "loans"."amount" is not null and "loans"."amount" > 0 and "loans"."item_name" is null and "loans"."quantity" is null)
        or ("loans"."type" = 'barang' and "loans"."item_name" is not null and "loans"."quantity" is not null and "loans"."quantity" > 0 and "loans"."amount" is null))
);
--> statement-breakpoint
ALTER TABLE "loans" ADD CONSTRAINT "loans_borrower_id_borrowers_id_fk" FOREIGN KEY ("borrower_id") REFERENCES "public"."borrowers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "loans_borrower_id_idx" ON "loans" USING btree ("borrower_id");