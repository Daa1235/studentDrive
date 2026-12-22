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

The app connects automatically to the live server, you just need to run the client.

```bash
cd client
pnpm install
pnpm start
```

### How to run the server locally
- Start MongoDB on the deafault port `27017`
```bash
mongod
```
- Install the server dependencies
```bash
cd server
pnpm install
```
- Load the demo data
```bash
pnpm demo-data
```

- Start server
```bash
pnpm start
```
The server runs on `http://localhost:3000`

---
### API
- The server is hosted on the server **http://10.17.0.241:3000**

| Method | Route | Description | Body / Query |
|---|---|---|---|
| POST |`/api/register`|Create an account | `{ name, email, password }` |
| POST | `/api/login` | Log in | `{ email, password }` |
| GET | `/api/degrees?user=` | Degrees of the user | `user` = email |
| POST | `/api/degrees` | Create a degree | `{ from, name, short, level, years, ects }` |
| GET | `/api/degrees/:id` | Details of degree | — |
| GET | `/api/degrees/:id/courses` | Courses of a degree | — |
| POST | `/api/courses` | Add a course to a degree | `{ degreeId, from, name, year, semester, ects, required }` |
| GET | `/api/courses/:id` | Details of a course | — |
| GET | `/api/courses/:id/contents?category=` | Files of a course | `category` (optional): `exams`, `slideshows`, `summaries` |
| POST | `/api/contents` | Upload file | `{ courseId, from, title, description, kind }` |
| GET | `/api/contents/:id` | Details of a file | — |
| GET | `/api/contents/:id/votes?user=` | Likes/Dislikes of a file | `user` (optional) = email |
| POST | `/api/contents/:id/vote` | Like/Dislike /Remove vote | `{ email, value }` (`1`, `-1`, `0`) |
| GET | `/api/contents/:id/comments` | Comments of a File | — |
| POST | `/api/contents/:id/comments` | Add Comment | `{ email, text }` |
| GET | `/api/invites?user=` | Invites of a User | `user` = email |
| POST | `/api/invites` | Invite someone to Degree | `{ degreeId, from, to }` |
| POST | `/api/invites/:id/accept` | Accept invite | `{ email }` |
| POST | `/api/invites/:id/decline` | Decline invite | `{ email }` |
---
### Structure
The project is divide in two parts: **client** and **server**.


The **client** is the app, made width Electron, HTML, CSS and JavaScript.

The **server** is made in Node.js and save the data in MongoDB.

The **client** and **server** talk through API in JSON, on port `3000`

---
### Division of work
| Name | Contributions |
|---|---|
| Duarte Baptista | • User registration and login<br>• Like/dislike and comment features<br>• MongoDB driver setup and database connection script<br>• Responsive layout adjustments and fixes<br>• README |
| Paulo Baia | • Repository setup and organisation<br>• Integration of the code exported from Figma<br>• Rewrite of `api.js`, `sidebar.js` and `utils.js`<br>• Refactoring of `server.js` and `mongo.js`<br>• Degree and course creation<br>• File upload<br>• Invite button<br>• Linking accounts to repositories<br>• Account menu and username in the header<br>• Independent scrolling for sidebar and main area<br>• CSS organisation and sidebar fixes<br>• Server deployment (server IP, MongoDB port, dependencies)<br>• Demo data script<br>• Bug and security fixes<br>• Merge conflict resolution |









---
### Authors
- Duarte Baptista | 2023212845 | 2026/27 | 
- Paulo Baía | 2023211591 | 2026/27 | 
