const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./modules/auth/auth.routes');
const testcaseRoutes = require('./modules/testcaseManagement/testcase.route');
const projectRoutes = require('./modules/projectManagement/project.route');   // <-- add
const moduleRoutes = require('./modules/moduleManagement/module.route');     // <-- add
const errorHandler = require('./middleware/errorHandler');


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Testcase backend (pg) is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);      // new
app.use('/api/modules', moduleRoutes);        // new
app.use('/api/testcases', testcaseRoutes);


app.use(errorHandler);

module.exports = app;
