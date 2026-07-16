import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

const ICON_OPTIONS = ['🏠', '🍔', '🚗', '💊', '👩🏻‍🎓', '🎬', '�️', '✈️', '💰', '💼', '🎁', '⚡', '📱', '🏋️', '🎮', '📚', '🍕', '☕', '�', '🏥'];

const Categories = () => {
  const { categories, createCategory, deleteCategory } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    icon: '🏠',
    color: '#3B82F6',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCategory(formData);
      setShowModal(false);
      setFormData({
        name: '',
        type: 'expense',
        icon: '🏠',
        color: '#3B82F6',
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure? This will affect existing transactions with this category.')) {
      await deleteCategory(id);
    }
  };

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="w-full max-w-none">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">Category Management</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Category
          </button>
        </div>

        {/* Income Categories */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-5 text-gray-900 dark:text-gray-100">Income Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {incomeCategories.length > 0 ? (
              incomeCategories.map((cat) => (
                <div key={cat._id} className="card relative">
                  <button
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-transparent text-gray-500 hover:bg-danger hover:text-white transition-all text-2xl"
                    onClick={() => handleDelete(cat._id)}
                  >
                    ×
                  </button>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl">{cat.icon}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{cat.name}</h3>
                      <span className="inline-block px-3 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-medium mt-1">
                        Income
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card col-span-full">
                <p className="text-center text-gray-600 py-5">No income categories yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Expense Categories */}
        <div>
          <h2 className="text-2xl font-semibold mb-5 text-gray-900 dark:text-gray-100">Expense Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {expenseCategories.length > 0 ? (
              expenseCategories.map((cat) => (
                <div key={cat._id} className="card relative">
                  <button
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-transparent text-gray-500 hover:bg-danger hover:text-white transition-all text-2xl"
                    onClick={() => handleDelete(cat._id)}
                  >
                    ×
                  </button>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl">{cat.icon}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{cat.name}</h3>
                      <span className="inline-block px-3 py-1 bg-danger/10 text-danger rounded-full text-xs font-medium mt-1">
                        Expense
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card col-span-full">
                <p className="text-center text-gray-600 py-5">No expense categories yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Create Category Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000] p-5" onClick={() => setShowModal(false)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Create Category</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label">Category Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Groceries"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Type</label>
                  <select
                    name="type"
                    className="form-input"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Icon</label>
                  <div className="grid grid-cols-10 gap-2 p-3 border border-gray-300 rounded-lg max-h-40 overflow-y-auto">
                    {ICON_OPTIONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        className={`text-2xl p-2 rounded hover:bg-gray-100 ${
                          formData.icon === icon ? 'bg-primary/10 ring-2 ring-primary' : ''
                        }`}
                        onClick={() => setFormData({ ...formData, icon })}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Category
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
