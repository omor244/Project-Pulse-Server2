require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb')
const admin = require('firebase-admin')
const port = process.env.PORT || 5000
const decoded = Buffer.from(process.env.FB_SERVICE_KEY, 'base64').toString(
  'utf-8'
)
const serviceAccount = JSON.parse(decoded)
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
})

const app = express()
// middleware
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5000',
      '',
    ],
    credentials: true,
    optionSuccessStatus: 200,
  })
)
app.use(express.json())

// jwt middlewares
// const verifyJWT = async (req, res, next) => {
//   const token = req?.headers?.authorization?.split(' ')[1]
//   console.log(token)
//   if (!token) return res.status(401).send({ message: 'Unauthorized Access!' })
//   try {
//     const decoded = await admin.auth().verifyIdToken(token)
//     req.tokenEmail = decoded.email
//     console.log(decoded)
//     next()
//   } catch (err) {
//     console.log(err)
//     return res.status(401).send({ message: 'Unauthorized Access!', err })
//   }
// }

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
})
async function run() {
  const db = client.db("Project-Plus")
  const usersCollection = db.collection("users")
  const projectsCollection = db.collection("Projects")
  const clientfeedbackColl = db.collection("Client_Feedback")
  try {

    app.post('/users', async (req, res) => {
      const userdata = req.body
      userdata.created_At = new Date().toLocaleDateString()
      userdata.last_loggedIn = new Date().toLocaleDateString()
      userdata.role = "client"

      const alreatyexist = await usersCollection.findOne({ email: userdata.email })

      if (alreatyexist) {

        const result = await usersCollection.updateOne({ email: userdata.email }, {
          $set: {
            last_loggedIn: new Date().toLocaleDateString()
          }
        })

        return res.send(result)
      }
      const result = await usersCollection.insertOne(userdata)

      res.send(result)
    })

    app.get('/user', async (req, res) => {
      
      const email = req.query.email 
      const query = { email: email } 
      const result = await usersCollection.findOne(query)

      res.send(result)
    } )



    app.post('/projects', async (req, res) => {

      const data = req.body

      const result = await projectsCollection.insertOne(data)

      res.send(result)
    })

    app.get('/projects', async (req, res) => {

      const result = await projectsCollection.find().toArray()

      res.send(result)
    })

    app.get('/project/:id', async (req, res) => {

      const id = req.params.id
      const query = { _id: new ObjectId(id) }
      const result = await projectsCollection.findOne(query)
      console.log(result)

      res.send(result)
    })

    app.get('/risk', async (req, res) => {
      try {
        const query = { risk_level: "High" };

        const result = await projectsCollection.find({risk_level:"High"}).toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Error fetching risk projects" });
      }
    });

    app.get('/myProjects', async (req, res) => {
      const email = req.query.email;

      if (!email) {
        return res.status(400).send({ message: "Email required" });
      }

      const query = {client_email: email }

      const result = await projectsCollection.find(query).toArray();
      res.send(result);
    });

    app.patch('/project/:id', async (req, res) => {
      const id = req.params.id 
      const data = req.body 
      
      const query = { _id: new ObjectId(id) }
 
      const updatedDec = {
        $set: {
          risk_level: data.risk_level, 
          progress: data.progress
        }
      }

    

      const result = await projectsCollection.updateOne(query, updatedDec)
      
      res.send(result)
    })

    app.get('/employee/check-in', async (req, res) => {
      const email = req.query.email;
      if (!email) {
        return res.status(400).send({ message: "Email required" });
      }
      const query = {employee_email: email }
      const result = await clientfeedbackColl.find(query).toArray();
      res.send(result);
    });

    app.post('/feedback', async (req, res) => {
         

      const data = req.body 
      const result = await clientfeedbackColl.insertOne(data)
      res.send(result)
    })

    app.delete('/feedback/:id', async (req, res) => {
         
          const id = req.params.id 
           const query = {_id: new ObjectId(id)}
      const result = await clientfeedbackColl.deleteOne(query)
      res.send(result)
    })

  





    // Send a ping to confirm a successful connection
    await client.db('admin').command({ ping: 1 })
    console.log(
      'Pinged your deployment. You successfully connected to MongoDB!'
    )
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir)

app.get('/', (req, res) => {
  res.send('Hello from Server..')
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
