class ChangeInflationTypeInPortfolios < ActiveRecord::Migration[7.1]
  def change
    change_column :portfolios, :inflation, :decimal, precision: 10, scale: 2
  end
end
