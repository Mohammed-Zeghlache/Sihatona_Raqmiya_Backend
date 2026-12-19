const crypto = require('crypto');

const targetHash = '$2b$10$CrptE2U.tE87o0VBHwNMyejZkAAIxfL8uHr1dbwi9RDMh5bJGgrxC'; // example: md5("hello")
const wordlist = ['hello', 'password', 'admin', '123456', 'letmein'];

for (const word of wordlist) {
  const hash = crypto.createHash('md5').update(word).digest('hex');
  if (hash === targetHash) {
    console.log('Found:', word);
    break;
  }
}