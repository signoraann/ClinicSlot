@ECHO OFF
SETLOCAL
SET MAVEN_PROJECTBASEDIR=%~dp0
IF "%JAVA_HOME%"=="" (
  FOR /F "delims=" %%i IN ('where java 2^>NUL') DO (
    SET "JAVA_EXE=%%i"
    GOTO :found_java
  )
  ECHO JAVA_HOME not set and java not found on PATH.
  EXIT /B 1
  :found_java
  FOR %%I IN ("%JAVA_EXE%") DO SET "JAVA_BIN_DIR=%%~dpI"
  FOR %%I IN ("%JAVA_BIN_DIR%..") DO SET "JAVA_HOME=%%~fI"
)
SET "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
IF NOT EXIST "%JAVA_EXE%" (
  ECHO JAVA_HOME is set to an invalid directory: %JAVA_HOME%
  EXIT /B 1
)
SET WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar
"%JAVA_EXE%" -classpath "%WRAPPER_JAR%" "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" org.apache.maven.wrapper.MavenWrapperMain %*
ENDLOCAL
EXIT /B %ERRORLEVEL%
