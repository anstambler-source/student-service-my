import {afterEach, describe, expect, it, jest} from '@jest/globals';

// 1. Мокаем репозиторий ДО импорта сервиса
const mockRepo = {
    findStudentById: jest.fn(),
    createStudent: jest.fn(),
    deleteStudentById: jest.fn(),
    updateStudent: jest.fn(),
    updateStudentScore: jest.fn(),
    findStudentsByName: jest.fn(),
    countStudentsByName: jest.fn(),
    findStudentsMinScore: jest.fn()
};

jest.unstable_mockModule('../repository/studentRepository.js', () => mockRepo);

// 2. Импортируем сервис ПОСЛЕ моков
const service = await import('../service/studentService.js');

describe('studentService', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    // addStudent
    it('addStudent should return false if student exists', async () => {
        mockRepo.findStudentById.mockResolvedValue({id: 1});

        const result = await service.addStudent({id: 1, name: 'Anton', password: '123'});

        expect(result).toBe(false);
        expect(mockRepo.createStudent).not.toHaveBeenCalled();
    });

    it('addStudent should create student if not exists', async () => {
        mockRepo.findStudentById.mockResolvedValue(null);

        const result = await service.addStudent({id: 1, name: 'Anton', password: '123'});

        expect(result).toBe(true);
        expect(mockRepo.createStudent).toHaveBeenCalledWith({
            _id: 1,
            name: 'Anton',
            password: '123'
        });
    });

    // findStudent
    it('findStudent should return student', async () => {
        const student = {id: 1};
        mockRepo.findStudentById.mockResolvedValue(student);

        const result = await service.findStudent(1);

        expect(result).toEqual(student);
    });

    // deleteStudent
    it('deleteStudent should call repo', async () => {
        mockRepo.deleteStudentById.mockResolvedValue(true);

        const result = await service.deleteStudent(1);

        expect(result).toBe(true);
        expect(mockRepo.deleteStudentById).toHaveBeenCalledWith(1);
    });

    // updateStudent
    it('updateStudent should remove scores field', async () => {
        const dbStudent = {
            toObject: () => ({
                id: 1,
                name: 'Anton',
                scores: {math: 100}
            })
        };

        mockRepo.updateStudent.mockResolvedValue(dbStudent);

        const result = await service.updateStudent(1, {name: 'New'});

        expect(result.scores).toBeUndefined();
        expect(result.name).toBe('Anton');
    });

    // addScore
    it('addScore should call repo', async () => {
        mockRepo.updateStudentScore.mockResolvedValue(true);

        const result = await service.addScore(1, 'math', 90);

        expect(result).toBe(true);
        expect(mockRepo.updateStudentScore).toHaveBeenCalledWith(1, 'math', 90);
    });

    // findByName
    it('findByName should return students', async () => {
        const students = [{name: 'Anton'}];
        mockRepo.findStudentsByName.mockResolvedValue(students);

        const result = await service.findByName('Anton');

        expect(result).toEqual(students);
    });

    // countByNames
    it('countByNames should return count', async () => {
        mockRepo.countStudentsByName.mockResolvedValue(5);

        const result = await service.countByNames(['Anton', 'Ivan']);

        expect(result).toBe(5);
        expect(mockRepo.countStudentsByName).toHaveBeenCalledWith(['Anton', 'Ivan']);
    });

    // findByMinScore
    it('findByMinScore should return filtered students', async () => {
        const students = [{name: 'Anton', score: 90}];
        mockRepo.findStudentsMinScore.mockResolvedValue(students);

        const result = await service.findByMinScore('math', 80);

        expect(result).toEqual(students);
    });

});