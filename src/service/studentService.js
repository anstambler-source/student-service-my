import * as repo from '../repository/studentRepository.js';

export const addStudent = async ({id, name, password}) => {
    if (await repo.findStudentById(id)) {
        return false;
    }
    await repo.createStudent({_id: id, name, password});
    return true;
}

export const findStudent = async (id) => {
    return  await repo.findStudentById(id);
}

export const deleteStudent = async (id) => {
    return  await repo.deleteStudentById(id)
}

export const updateStudent = async (id, data) => {
    const studentDoc = await repo.updateStudent(id, data);
    if (!studentDoc) {
        return null
    }
    const student = studentDoc.toObject()
    student.scores = undefined
    return student;
}

export const addScore = async (id, exam, score) => {
    return await repo.updateStudentScore(id, exam, score);
}

export const findByName = async (name) => {
    return  await repo.findStudentsByName(name);
}

export const countByNames = (names) => {
    return repo.countStudentsByName(names)
}

export const findByMinScore = async (exam, minScore) => {
    return  await repo.findStudentsMinScore(exam, minScore);
}
