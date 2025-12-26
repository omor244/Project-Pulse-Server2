const fs = require('fs')
const jsonData = fs.readFileSync('./project-pluse-firebase-adminsdk-fbsvc-87695168c9.json')

const base64String = Buffer.from(jsonData, 'utf-8').toString('base64')
console.log(base64String)
