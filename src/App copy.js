import React, { useEffect, useState } from "react";
import { ref, push, set, onValue } from "firebase/database";
import { db } from "./firebase";
import './App.css';

function App() {

  const [form,setForm] = useState({
    className:"",
    studentNo:"",
    name:"",
    korean:"",
    english:"",
    math:"",
  });

  const [students, setStudents] = useState([]);
  const getGrade = (avg) => {
    if(avg>=90) return "A";
    if(avg>=80) return "B";
    if(avg>=70) return "C";
    if(avg>=60) return "D";
    return "F";
  };

  // 계산작업
  const calculateScore = () => {
    const korean = Number(form.korean);
    const english = Number(form.english);
    const math = Number(form.math);
    const total = korean+english+math;
    const avg = total/3;
    const grade = getGrade(avg);

    return { //값을 받아서 보냄
      total,
      avg:avg.toFixed(2), //소수점 둘째자리까지
      grade,
    };
  };

  const onChange = (e) => {
    const {name, value} = e.target;

    setForm({
      ...form,
      [name]:value,
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault(); //새로고침 방지
  };

  if (
    !form.className ||
    !form.studentNo ||
    !form.name ||
    !form.korean === "" || //타입까지 같아야 함 (===)
    !form.english === "" ||
    !form.math === ""     
  ) { //참이면(하나라도 값이 없으면)
    alert("모든 값을 입력하세요.")
    return ; //다음으로 넘어가지 X 

  const korean = Number(form.korean);
  const english = Number(form.english);
  const math = Number(form.math);

  if(
    korean < 0 ||
    korean > 100 ||
    english < 0 ||
    english > 100 ||
    math < 0 ||
    math > 100
  ) {
    alert("점수는 0~100 사이로 입력하세요.")
    return;
  }

  const {total, avg, grade} = calculateScore();
  const newStudentRef = push(ref(db,"score")) //push=> firebase 리얼타입데이터베이스에 위치 잡는 기능 

  await set(newStudentRef, { //firebase score라는 db에 저장하는 부분
    id:newStudentRef.key,
    className:form.className,
    studentNo:form.studentNo,
    name:form.name,
    korean,
    english,
    math,
    total,
    avg,
    grade,
    createAt:Date.now(), //날짜부터 시간까지 나옴, 숫자로 들어감
  });

  setForm({
    className:"",
    studentNo:"",
    name:"",
    korean:"",
    english:"",
    math:"",
  });

  const onDelete = async(id) => {
    if(!window.confirm("삭제하시겠습니까?")) return;

    await remove(ref(db,"scores/" + id));
  };
  
  useEffect(() => {
    const scoresRef = ref(db,"scores");
    const unsubscribe = onValue(scoresRef,(snapshot)=> {
      const data = snapshot.val();
      if(data) {//최신순 정렬(내림차순)
        const list = Object.values(data).sort(
          (a,b) => b.createAt - a.createAt
        );

        setStudents(list);
      }else {
        setStudents([]);
      }
    });
    return () => unsubscribe();
  },[]);
  };

  //공백이 하나라도 있으면 아무것도 안뜸
  const preview =
  form.korean !== "" && form.english !== "" && form.math !== ""
  ? calculateScore()
  :null;
  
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
           type="number" //숫자 화살표 가능한 타입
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

      {/* ###성적 출력 테이블 부분### */}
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

        {/* ### 데이터 찍는 부분 ### */}
      <tbody>
        {students.length === 0 ? ( //참인 부분 (입력된 게 없으면)
          <tr>
            <td colSpan="10">등록된 성적이 없습니다.</td>
          </tr>
        ):( //거짓인 부분 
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
              <td><button onClick={() => onDelete(student.id)}>삭제</button></td>
            </tr>
          ))
        )}
      </tbody>
    </table>
   
    </div>
  );
}

export default App;
