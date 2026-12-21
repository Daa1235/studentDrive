<h1 align="center">Project - StudentDrive</h1>

<p align="center">
A shared drive for university students
</p>

<p align="center">
<img src="img/app.png">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />

</p>


---
### Description
- StudentDrive is a desktop app where university students can share study materials.
- Each course functions as a repository shared among the students.

---
### What can you do?

**Account**
- Create an account or log in
- Create a degree
- Invite people, accept or decline invites

**Degrees**
- Add courses to a degree, by year and semester
- See all courses

**Courses**
- Search for the files in different categories: Exams, Slideshows, Summaries
- See the latest uploaded files
- Open the file and see the details

**Feedback**
- Like/Dislike a file
- Add a comment to give your opinion about the file

---
### How to run it?
Before you begin, ensure you have the following:
- Node.js() (to run the server and the app)
- pnpm() (to install dependencies)
- MongoDB() (the database)

There are already two test accounts where you can log in:
| Email | Pass |
|---|---|
| test1@test.test | test1 |
| test2@test.test | test2 |

---
### Structure
The project is divide in two parts: **client** and **server**.


The **client** is the app, made width Electron, HTML, CSS and JavaScript.

The **server** is made in Node.js and save the data in MongoDB.

The **client** and **server** talk through API in JSON, on port `3000`

---
### Authors
- Duarte Baptista | 2023212845 | 2026/27 | 
- Paulo Baía | 2023211591 | 2026/27 | 
