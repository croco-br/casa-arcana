.PHONY: lint test build adb

# GraalVM's jlink breaks Android system-module transforms; prefer a plain JDK.
JDK := $(shell [ -d $(HOME)/.sdkman/candidates/java/21.0.9-tem ] && echo $(HOME)/.sdkman/candidates/java/21.0.9-tem)
export JAVA_HOME := $(if $(JDK),$(JDK),$(JAVA_HOME))

lint:
	cd mobile && npm run lint

test:
	cd mobile && npm test

build:
	cd mobile && sh scripts/make-www.sh
	cd mobile && ./node_modules/.bin/cap sync android
	cd mobile/android && ./gradlew :app:assembleDebug

adb: build
	adb uninstall app.casaarcana.mobile >/dev/null 2>&1 || true
	adb install mobile/android/app/build/outputs/apk/debug/app-debug.apk
