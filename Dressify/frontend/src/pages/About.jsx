import React from 'react';

export default function About() {
  return (
    <div className="catalog-container">
      <div className="glass glass-card about-card">
        <h2>About Dressify</h2>
        <p>
          Dressify is a lightweight fashion catalog and inventory management app for managing
          products, categories, and stock in one place.
        </p>

        <div className="about-grid">
          <div>
            <h3>What you can do</h3>
            <ul>
              <li>Create, update, and delete products.</li>
              <li>Organize products under custom categories.</li>
              <li>Track inventory by size and color variants.</li>
              <li>Manage authentication with secure login and registration.</li>
            </ul>
          </div>

          <div>
            <h3>Technology stack</h3>
            <ul>
              <li>Frontend: React + Vite</li>
              <li>Backend: Node.js + Express</li>
              <li>Database: SQLite</li>
              <li>Auth: JSON Web Tokens (JWT)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
