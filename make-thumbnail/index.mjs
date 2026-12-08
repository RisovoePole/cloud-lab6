import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

const s3 = new S3Client({});

export const handler = async (event) => {
  console.log("Получено событие:", JSON.stringify(event));

  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));
    const thumbKey = key.replace(/^uploads\//, "thumbnails/");

    const original = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const body = Buffer.from(await original.Body.transformToByteArray());

    const thumbnail = await sharp(body).resize({ width: 200 }).jpeg().toBuffer();

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: thumbKey,
      Body: thumbnail,
      ContentType: "image/jpeg",
    }));

    console.log(`Создано превью ${thumbKey}: ${body.length} -> ${thumbnail.length} байт`);
  }
};
