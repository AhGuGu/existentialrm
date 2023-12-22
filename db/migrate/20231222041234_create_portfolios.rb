class CreatePortfolios < ActiveRecord::Migration[7.1]
  def change
    create_table :portfolios do |t|
      t.integer :savings
      t.integer :income
      t.integer :expenses
      t.integer :number_of_years
      t.integer :inflation
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end
  end
end
