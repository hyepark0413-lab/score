import React, { useEffect, useState } from "react";
import { ref, push, set, onValue, remove } from "firebase/database";
import { db } from "./firebase";

function App() {
  const [form, setForm] = useState({
    className: "",
    studentNo: "",
    name: "",
    korean: "",
    english: "",
    math: "",
  });

  const [students, setStudents] = useState([]);

  const getGrade = (avg) => {
    if (avg >= 90) return "A";
    if (avg >= 80) return "B";
    if (avg >= 70) return "C";
    if (avg >= 60) return "D";
    return "F";
  };

  const calculateScore = () => {
    const korean = Number(form.korean);
    const english = Number(form.english);
    const math = Number(form.math);

    const total = korean + english + math;
    const avg = total / 3;
    const grade = getGrade(avg);

    return {
      total,
      avg: avg.toFixed(2),
      grade,
    };
  };

  const onChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.className ||
      !form.studentNo ||
      !form.name ||
      form.korean === "" ||
      form.english === "" ||
      form.math === ""
    ) {
      alert("모든 값을 입력하세요.");
      return;
    }

    const korean = Number(form.korean);
    const english = Number(form.english);
    const math = Number(form.math);

    if (
      korean < 0 ||
      korean > 100 ||
      english < 0 ||
      english > 100 ||
      math < 0 ||
      math > 100
    ) {
      alert("점수는 0~100 사이로 입력하세요.");
      return;
    }

    const { total, avg, grade } = calculateScore();

    const newStudentRef = push(ref(db, "scores"));

    await set(newStudentRef, {
      id: newStudentRef.key,
      className: form.className,
      studentNo: form.studentNo,
      name: form.name,
      korean,
      english,
      math,
      total,
      avg,
      grade,
      createdAt: Date.now(),
    });

    setForm({
      className: "",
      studentNo: "",
      name: "",
      korean: "",
      english: "",
      math: "",
    });
  };

  const onDelete = async (id) => {
    if (!window.confirm("삭제하시겠습니까?")) return;

    await remove(ref(db, "scores/" + id));
  };

  useEffect(() => {
    const scoresRef = ref(db, "scores");

    const unsubscribe = onValue(scoresRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.values(data).sort(
          (a, b) => b.createdAt - a.createdAt
        );

        setStudents(list);
      } else {
        setStudents([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const preview =
    form.korean !== "" && form.english !== "" && form.math !== ""
      ? calculateScore()
      : null;

  return (
    <div className="container">
      <h1>성적 관리 프로그램</h1>

      <form className="score-form" onSubmit={onSubmit}>
        <input
          type="text"
          name="className"
          placeholder="반"
          value={form.className}
          onChange={onChange}
        />

        <input
          type="text"
          name="studentNo"
          placeholder="학번"
          value={form.studentNo}
          onChange={onChange}
        />

        <input
          type="text"
          name="name"
          placeholder="이름"
          value={form.name}
          onChange={onChange}
        />

        <input
          type="number"
          name="korean"
          placeholder="국어"
          value={form.korean}
          onChange={onChange}
          min="0"
          max="100"
        />

        <input
          type="number"
          name="english"
          placeholder="영어"
          value={form.english}
          onChange={onChange}
          min="0"
          max="100"
        />

        <input
          type="number"
          name="math"
          placeholder="수학"
          value={form.math}
          onChange={onChange}
          min="0"
          max="100"
        />

        <button type="submit">저장</button>
      </form>

      {preview && (
        <div className="preview">
          총점: {preview.total} / 평균: {preview.avg} / 학점: {preview.grade}
        </div>
      )}

      <h2>성적 목록</h2>

      <table>
        <thead>
          <tr>
            <th>반</th>
            <th>학번</th>
            <th>이름</th>
            <th>국어</th>
            <th>영어</th>
            <th>수학</th>
            <th>총점</th>
            <th>평균</th>
            <th>학점</th>
            <th>삭제</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="10">등록된 성적이 없습니다.</td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.id}>
                <td>{student.className}</td>
                <td>{student.studentNo}</td>
                <td>{student.name}</td>
                <td>{student.korean}</td>
                <td>{student.english}</td>
                <td>{student.math}</td>
                <td>{student.total}</td>
                <td>{student.avg}</td>
                <td>{student.grade}</td>
                <td>
                  <button onClick={() => onDelete(student.id)}>삭제</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;