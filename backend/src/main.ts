import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { NextFunction, Request, Response } from 'express';
import { join } from 'path';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { AuthService } from './auth/auth.service';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({
    origin: ['http://localhost:8000', 'http://127.0.0.1:8000'],
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('员工成长档案与绩效评估系统')
    .setDescription('面向企业的人力资源成长档案、绩效评估与晋升观察平台')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const prisma = app.get(PrismaService);
  let connected = false;
  for (let i = 0; i < 30; i += 1) {
    try {
      await prisma.$connect();
      connected = true;
      break;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  if (!connected) {
    throw new Error('无法连接数据库');
  }

  const authService = app.get(AuthService);
  await authService.ensureBootstrapAccounts();

  const frontendDist = join(process.cwd(), 'frontend-dist');
  app.useStaticAssets(frontendDist);
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }
    if (req.path.startsWith('/api') || req.path.startsWith('/docs') || req.path.includes('.')) {
      return next();
    }
    return res.sendFile('index.html', { root: frontendDist });
  });

  const port = Number(process.env.PORT ?? 8000);
  logger.log(`server listening on http://0.0.0.0:${port}`);
  await app.listen(port, '0.0.0.0');
}
bootstrap();
