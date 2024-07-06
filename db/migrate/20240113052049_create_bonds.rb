class CreateBonds < ActiveRecord::Migration[7.1]
  def change
    create_table :bonds do |t|
      t.string :name
      t.integer :norminal_amount
      t.integer :settled_amount
      t.date :start_date
      t.integer :start_price
      t.boolean :coupon
      t.decimal :coupon_amount
      t.string :coupon_mode
      t.boolean :perpetual
      t.date :call_date
      t.decimal :callable_coupon
      t.date :maturity_date
      t.date :end_date
      t.decimal :end_price
      t.string :remarks
      t.references :portfolio, null: false, foreign_key: true

      t.timestamps
    end
  end
end
