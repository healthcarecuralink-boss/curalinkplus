-- CuralinkPlus Schema
-- Run this in your Neon SQL editor

CREATE TABLE IF NOT EXISTS agencies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(100),
  password_hash VARCHAR(255) NOT NULL,
  pincode VARCHAR(10) DEFAULT '500034',
  area VARCHAR(100) DEFAULT 'Hyderabad',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nurses (
  id SERIAL PRIMARY KEY,
  agency_id INTEGER REFERENCES agencies(id),
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  pincode VARCHAR(10),
  area VARCHAR(100),
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available','on_job','offline')),
  services TEXT[] DEFAULT ARRAY['nurse'],
  equipment TEXT[] DEFAULT ARRAY[]::TEXT[],
  current_lat NUMERIC(10,7),
  current_lng NUMERIC(10,7),
  last_location_update TIMESTAMP,
  location_token VARCHAR(100) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nurse_jobs (
  id SERIAL PRIMARY KEY,
  nurse_id INTEGER REFERENCES nurses(id),
  agency_id INTEGER REFERENCES agencies(id),
  patient_name VARCHAR(100),
  patient_address TEXT,
  patient_pincode VARCHAR(10),
  service_type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'assigned' CHECK (status IN ('assigned','in_progress','completed')),
  assigned_at TIMESTAMP DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  estimated_minutes INTEGER
);

-- Hyderabad pincodes reference
CREATE TABLE IF NOT EXISTS hyd_areas (
  pincode VARCHAR(10) PRIMARY KEY,
  area_name VARCHAR(100)
);

INSERT INTO hyd_areas (pincode, area_name) VALUES
('500001', 'Abids'),
('500003', 'Secunderabad'),
('500004', 'Begumpet'),
('500007', 'Ameerpet'),
('500008', 'SR Nagar'),
('500016', 'Somajiguda'),
('500018', 'Jubilee Hills'),
('500033', 'Banjara Hills'),
('500034', 'Panjagutta'),
('500038', 'Madhapur'),
('500049', 'Gachibowli'),
('500050', 'Kondapur'),
('500072', 'Kukatpally'),
('500081', 'KPHB'),
('500082', 'Miyapur'),
('500084', 'Manikonda'),
('500089', 'Narsingi'),
('500032', 'Himayatnagar'),
('500029', 'Nampally'),
('500002', 'Koti')
ON CONFLICT (pincode) DO NOTHING;
