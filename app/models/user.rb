class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable
  validate :only_one_admin
  has_one :portfolio, dependent: :destroy

private

def only_one_admin
  if admin? && User.where(admin: true).exists?
    errors.add(:admin, 'There can only be one admin')
  end
end
end
