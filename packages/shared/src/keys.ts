/** DynamoDB single-table key builders. Email is never part of a key. */
export const sectionPk = (term: string, classId: string) => `SEC#${term.toUpperCase()}#${classId}`;
export const subSk = (subId: string) => `SUB#${subId}`;
export const STATUS_SK = "STATUS";
export const histSk = (isoTs: string) => `HIST#${isoTs}`;
export const devicePk = (tokenHash: string) => `DEV#${tokenHash}`;
export const emailPk = (emailHash: string) => `EMAIL#${emailHash}`;
export const EMAIL_SK = "META";
export const coursePk = (courseId: string) => `COURSE#${courseId}`;
export const instructorSk = (name: string) => `INSTR#${name}`;
