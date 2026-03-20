import * as repo from '../repository/studentRepository.js';

export const addStudent = async ({id, name, password}) => {
    if (await repo.findStudentById(id)) {
        return false;
    }
    await repo.createStudent({_id: id, name, password});
    return true;
}

export const findStudent = async (id) => {
    const student = await repo.findStudentById(id);
    if (student) {
        student.password = undefined;
    }
    return renameId(student);
}

export const deleteStudent = async (id) => {
    const student = await repo.deleteStudentById(id)
    if (student) {
        student.password = undefined;
    }
    return renameId(student);

    // const student = await repo.deleteStudentById(id);
    // if (student) {
    //     student.password = undefined;
    // }
    // return student;
}

export const updateStudent = async (id, data) => {
    // const student = (await repo.updateStudent(id, data)).toObject();
    const student = await repo.updateStudent(id, data);
    if (student) {
        student.scores = undefined
    }
    return renameId(student);

    // const student = await repo.updateStudent(id, data);
    // if (student) {
    //     const st = await repo.findStudentById(id)
    //     st.scores = undefined;
    //     return st
    // }
}

export const addScore = async (id, exam, score) => {
    return await repo.updateStudentScore(id, exam, score);

    // return repo.updateStudentScore(id, exam, score);
}

export const findByName = async (name) => {
    const students = await repo.findStudentsByName(name);
    return students.map(s => {
        s.password = undefined
        return renameId(s)
    })

    // const students = await repo.findStudentsByName(name);
    // return students.map(s => {
    //     s.password = undefined
    //     return s
    // });
}

export const countByNames = (names) => {
    return repo.countStudentsByName(names)

    // return repo.countStudentsByName(names);
}

export const findByMinScore = async (exam, minScore) => {
    const students = await repo.findStudentsMinScore(exam, minScore);
    return students.map(s => {
            s.password = undefined
            return renameId(s)
        });

    // const students = await repo.findStudentsMinScore(exam, minScore);
    //
    // return students.map(s => {
    //     s.password = undefined
    //     return s
    // });

    // const newStudents = []
    // for (const student of students) {
    //     newStudents.push(await findStudent(student._id));
    // }
    // return newStudents;
}

function renameId(student) {
    if (student) {
        student.id = student._id;
        delete student._id;
        return student;
    }
}