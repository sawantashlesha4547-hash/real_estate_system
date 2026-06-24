DROP TABLE IF EXISTS properties CASCADE;
DROP TABLE IF EXISTS agents CASCADE;

CREATE TABLE agents (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  phone VARCHAR(15)
);

CREATE TABLE properties (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100),
  type VARCHAR(50),
  price DECIMAL,
  location VARCHAR(100),
  bhk INT,
  bathrooms INT,
  square_feet INT,
  image_url TEXT,
  agent_id INTEGER REFERENCES agents(id) ON DELETE SET NULL

);

INSERT INTO agents (name, email, phone) VALUES
('Ravi Sharma', 'ravi@example.com', '9876543210'),
('Priya Mehta', 'priya@example.com', '9123456789');

INSERT INTO properties (title, type, price, location, bhk, bathrooms, square_feet, image_url, agent_id) VALUES
('Luxury Villa', 'Villa', 25000000, 'Goa', 5, 4, 4500, 'https://plus.unsplash.com/premium_photo-1682377521753-58d1fd9fa5ce?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170', 1),
('Modern Apartment', 'Apartment', 15000000, 'Mumbai', 3, 2, 1800, 'https://media.istockphoto.com/id/1165384568/photo/europe-modern-complex-of-residential-buildings.jpg?s=612x612&w=0&k=20&c=iW4NBiMPKEuvaA7h8wIsPHikhS64eR-5EVPfjQ9GPOA=', 2),
('Elegant House', 'House', 10000000, 'Delhi', 3, 3, 2000, 'https://plus.unsplash.com/premium_photo-1689609950112-d66095626efb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aG91c2V8ZW58MHx8MHx8fDA%3D&fm=jpg&q=60&w=3000', 2),
('Cozy Flat', 'Flat', 7500000, 'Pune', 2, 2, 1200, 'https://thearchitectsdiary.com/wp-content/uploads/2024/07/Flat-In-Pune-10.jpg', 1);
