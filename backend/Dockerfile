FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /app
COPY pom.xml ./
COPY .mvn .mvn
COPY src src
RUN java -classpath .mvn/wrapper/maven-wrapper.jar \
    "-Dmaven.multiModuleProjectDirectory=/app" \
    org.apache.maven.wrapper.MavenWrapperMain -q -DskipTests package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends wget \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/target/clinicslot-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
