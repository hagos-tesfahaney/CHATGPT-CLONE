import express from 'express';
const adminRouter = express.Router();

adminRouter.post('/users', (req, res) => {
    res.send('Users post endpoint');
})
adminRouter.post('/admins', (req, res) => {
    res.send(`Admins post endpoint`);
})

adminRouter.get('/users', (req, res) => {
    res.send('Users get endpoint');
})
adminRouter.get('/admins', (req, res) => {
    res.send('Admins get endpoint');
}   )

export default adminRouter;