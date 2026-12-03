
# Smart Exam Timetable Scheduler

## Project Overview

The Smart Exam Timetable Scheduler is a web application that automatically generates examination timetables using four different algorithmic approaches.

The main purpose of this project is to schedule examinations without conflicts. If two subjects have common students, those subjects cannot be scheduled in the same examination slot.

This project also demonstrates how different algorithms solve the same scheduling problem.

## Objectives

- Generate examination timetables automatically.
- Avoid examination scheduling conflicts.
- Compare four different algorithmic approaches.
- Display time and space complexity.
- Show all possible permutations and combinations of subjects.
- Understand how algorithms work through step-by-step explanations.

## Technologies Used

- HTML5 – Website structure
- CSS3 – Website design and styling
- JavaScript – Algorithm implementation and functionality
- Visual Studio Code – Code editor
- GitHub – Source code hosting

## Algorithms Used

### 1. Brute Force Algorithm

Brute Force tries different examination slot assignments until it finds a valid timetable.

- Time Complexity: O(k^n × (n + m))
- Space Complexity: O(n)

### 2. Greedy Algorithm

Greedy schedules subjects with the highest number of conflicts first and assigns the first available slot.

- Time Complexity: O(n log n + nkΔ + m)
- Space Complexity: O(n + m)

### 3. Divide and Conquer Algorithm

Divide and Conquer divides subjects into smaller groups and combines groups that do not have scheduling conflicts.

- Time Complexity: O(n² log n + m) (approximate for this implementation)
- Space Complexity: O(n log n + m)

### 4. Dynamic Programming Algorithm

Dynamic Programming calculates the minimum number of examination slots by storing and reusing previously calculated results.

- Time Complexity: O(3^n)
- Space Complexity: O(2^n)

## Project Features

- User input for examination subjects and student IDs.
- Input validation and error messages.
- Selection of four algorithms using tabs.
- Automatic examination timetable generation.
- Detection of common students between subjects.
- Conflict-free examination slot assignment.
- Step-by-step algorithm explanations.
- Time and space complexity display.
- All possible subject permutations.
- All possible non-empty subject combinations.
- Comparison of algorithm results.

## Project Structure

```text
Smart-Exam-Timetable/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Input Format

Enter one subject per line using the following format:

```text
Mathematics: S1,S2,S3,S4
Physics: S2,S3,S5
Chemistry: S1,S4,S6
Computer Science: S3,S5,S7
English: S6,S7,S8
Biology: S1,S5,S8
```

Enter the number of available examination slots.

## How the Project Works

1. The user enters subject names and student IDs.
2. The application validates the entered information.
3. The system identifies subjects that share students.
4. It creates a conflict graph between subjects.
5. The user selects one of the four algorithms.
6. The selected algorithm generates an examination timetable.
7. The application displays the result and algorithm complexity.
8. The application displays all possible permutations and combinations.

## How to Run the Project

1. Download or clone the project from GitHub.
2. Open the project folder in Visual Studio Code.
3. Make sure all four project files are in the same folder.
4. Open `index.html`.
5. Right-click and select **Open with Live Server**.

Alternatively, open `index.html` directly in your browser.

## Permutations and Combinations

The application displays all possible arrangements and groups of examination subjects.

For 6 subjects:

- Total permutations = 6! = 720
- Total non-empty combinations = 2⁶ - 1 = 63

Permutations consider the order of subjects, while combinations do not consider the order.

## Real-Life Applications

- College examination scheduling
- University timetable preparation
- School examination planning
- Employee shift scheduling
- Meeting scheduling
- Resource allocation

## Advantages

- Saves time in timetable preparation.
- Reduces scheduling conflicts.
- Provides multiple algorithmic approaches.
- Helps understand algorithm performance.
- Makes examination scheduling easier.

## Limitations

- The project supports a maximum of 8 subjects for displaying all permutations.
- The user must enter student IDs correctly.
- Greedy and Divide and Conquer are heuristic approaches and may not find a solution even when one exists.
- Dynamic Programming is suitable for small subject sets because its running time grows exponentially.

## Future Enhancements

- Add examination dates and timings.
- Add department-wise scheduling.
- Store timetable information in a database.
- Add student and administrator login.
- Export the generated timetable as PDF.
- Develop a mobile-friendly application.

## Conclusion

The Smart Exam Timetable Scheduler demonstrates how different algorithms can solve a real-world examination scheduling problem.

By using Brute Force, Greedy, Divide and Conquer, and Dynamic Programming, the project compares different approaches to timetable generation.

It also helps students understand algorithm execution, complexity, permutations, and combinations through an interactive web application.

## Author

Student Name: Snehalatha Borra

Project Name: Smart Exam Timetable Scheduler

Technologies: HTML, CSS, JavaScript

Subject: Design and Analysis of Algorithms
