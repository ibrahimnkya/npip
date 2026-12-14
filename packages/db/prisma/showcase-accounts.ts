/*
 * Run once on a showcase server, right after `pnpm --filter @tiips/db seed`.
 *
 * The seed's passwords are published in this repository, so on a public server they
 * must not work. This gives the three showcase accounts new random passwords (printed
 * once, here) and locks every other seeded account with a random password nobody sees.
 * Run it again to issue new showcase passwords.
 */
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../index";

const SHOWCASE = ["admin@npip.co.tz", "insurer@npip.co.tz", "vendor@npip.co.tz"];
const LOCKED = ["admin@iipt.co.tz", "festus@gmail.com", "info@alliance.co.tz", "info@jubilee.co.tz", "info@strategis.co.tz"];

// 16 characters from an unambiguous alphabet, easy to read out and type.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const randomPassword = (length = 16) => Array.from(crypto.randomBytes(length), (b) => ALPHABET[b % ALPHABET.length]).join("");

async function main() {
    const issued: { email: string; role: string; password: string }[] = [];

    for (const email of SHOWCASE) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            console.warn(`Skipped ${email}: not found. Run the seed first.`);
            continue;
        }
        const password = randomPassword();
        await prisma.user.update({ where: { email }, data: { password: await bcrypt.hash(password, 10) } });
        issued.push({ email, role: user.role, password });
    }

    let locked = 0;
    for (const email of LOCKED) {
        const result = await prisma.user.updateMany({ where: { email }, data: { password: await bcrypt.hash(randomPassword(32), 10) } });
        locked += result.count;
    }

    console.log("\nShowcase accounts (shown once, store them somewhere safe):\n");
    for (const a of issued) console.log(`  ${a.role.padEnd(8)} ${a.email.padEnd(22)} ${a.password}`);
    console.log(`\nLocked ${locked} other seeded account(s).\n`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
