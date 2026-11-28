/*====LAMP ON/ OFF====*/

function turnOnLamp() {

    const lamp = document.querySelector(".lamp");

    const loginCard = document.getElementById("lampCard");

    const message = document.getElementById("lampMessage");

    /*====LAMP ON====*/

    if (!lamp.classList.contains("on")) {

        lamp.classList.add("on");

        loginCard.classList.add("show");

        message.innerText = "Welcome to Student ERP";

    }

    /*====LAMP OFF====*/

    else {

        lamp.classList.remove("on");

        loginCard.classList.remove("show");

        message.innerText = "Turn on the lamp to enter the Student ERP";

    }

}

async function login(event){
    
    event.preventDefault();

    const studentId=document.getElementById("studentId").value;

    const password=document.getElementById("password").value;

    const response=await fetch("login",{

        method:"POST",

        headers: {
            "Content-Type":"application/json"
        },
    });

    const result =await response.json();

    if (result.success){
        alert("Welcome"+ result.student.name);

    document.getElementById("loginSection").style.display="none";

    document.getElementById("dashboard").style.display="block";

    }else{
        
        alert(result.message);

    }
    
}