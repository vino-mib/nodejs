const getRandomNumber = () => {
  const randomNum = Math.floor(Math.random() * 1000) + 1;
  console.log('Random number:', randomNum);
  return randomNum;
};

// Example usage - this will run when the file is executed
getRandomNumber();

export default getRandomNumber;