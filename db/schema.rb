# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_10_20_082655) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "action_text_rich_texts", force: :cascade do |t|
    t.string "name", null: false
    t.text "body"
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["record_type", "record_id", "name"], name: "index_action_text_rich_texts_uniqueness", unique: true
  end

  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "blogs", force: :cascade do |t|
    t.string "title"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "bonds", force: :cascade do |t|
    t.string "name"
    t.integer "norminal_amount"
    t.integer "settled_amount"
    t.date "start_date"
    t.integer "start_price"
    t.boolean "coupon"
    t.decimal "coupon_amount"
    t.string "coupon_mode"
    t.boolean "perpetual"
    t.date "call_date"
    t.decimal "callable_coupon"
    t.date "maturity_date"
    t.date "end_date"
    t.decimal "end_price"
    t.string "remarks"
    t.bigint "portfolio_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["portfolio_id"], name: "index_bonds_on_portfolio_id"
  end

  create_table "insurances", force: :cascade do |t|
    t.string "name"
    t.string "insurance_type"
    t.integer "premium"
    t.string "premium_mode"
    t.integer "premium_tenor"
    t.integer "tenor"
    t.integer "payout_amount"
    t.date "payout_start"
    t.string "payout_mode"
    t.integer "payout_duration"
    t.date "maturity_date"
    t.integer "maturity_amount"
    t.string "remarks"
    t.bigint "portfolio_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["portfolio_id"], name: "index_insurances_on_portfolio_id"
  end

  create_table "portfolios", force: :cascade do |t|
    t.integer "savings"
    t.integer "income"
    t.integer "expenses"
    t.integer "number_of_years"
    t.decimal "inflation", precision: 10, scale: 2
    t.bigint "user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_portfolios_on_user_id"
  end

  create_table "structured_notes", force: :cascade do |t|
    t.string "name"
    t.integer "capital"
    t.boolean "payout"
    t.decimal "payout_percentage"
    t.string "payout_frequency"
    t.string "underlying1"
    t.integer "underlying1_start_price"
    t.string "underlying2"
    t.integer "underlying2_start_price"
    t.string "underlying3"
    t.integer "underlying3_start_price"
    t.string "underlying4"
    t.integer "underlying4_start_price"
    t.integer "tenor"
    t.decimal "knock_out"
    t.decimal "knock_in"
    t.decimal "put_strike"
    t.decimal "knock_out_step_down"
    t.string "remarks"
    t.bigint "portfolio_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["portfolio_id"], name: "index_structured_notes_on_portfolio_id"
  end

  create_table "unit_trusts", force: :cascade do |t|
    t.string "name"
    t.string "unit_trust_type"
    t.integer "capital"
    t.date "start_date"
    t.integer "start_price"
    t.integer "units"
    t.boolean "dividend"
    t.string "dividend_mode"
    t.integer "dividend_amount"
    t.date "end_date"
    t.integer "end_price"
    t.integer "end_amount"
    t.string "remarks"
    t.bigint "portfolio_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["portfolio_id"], name: "index_unit_trusts_on_portfolio_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "admin"
    t.integer "age"
    t.string "job"
    t.string "first_name"
    t.string "last_name"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "bonds", "portfolios"
  add_foreign_key "insurances", "portfolios"
  add_foreign_key "portfolios", "users"
  add_foreign_key "structured_notes", "portfolios"
  add_foreign_key "unit_trusts", "portfolios"
end
